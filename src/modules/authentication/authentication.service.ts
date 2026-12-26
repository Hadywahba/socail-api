import { TokenPayload } from './../../../node_modules/google-auth-library/build/src/auth/loginticket.d';
import { HydratedDocument } from "mongoose"
import { SignInDto, SignUpDto } from "./dto/authentication.dto"
import { UserRepo } from "../../common/repository"
import { IJwtPayload, IUser } from "../../common/interfaces"
import { Huser } from "../../DB/model"
import { cashService, CashService } from "../../common/redis"
import { TokenService } from "../../common/token"
import { ACCESS_EXPIRES_IN, WEB_CLIENT_IDS } from "../../config"
import { BadRequestException, ConflictException, TooManyRequestsException, UnauthorizedException } from "../../common/exceptions"
import { JwtPayload } from "jsonwebtoken"
import { compare, encrypt, hash } from "../../common/security"
import { EmailSubjectEnum, LogOutTypeEnum, ProviderEnum } from "../../common/enum"
import { cteateOTP } from "../../common/utils/otp"
import { resetPasswordKey, userBaseRevokeTokenKey, UserEmailKey, UserEmailLoginTrialsKey, UserEmailTrialsKey } from "../../common/keys"
import { emailEvent } from "../../common/events"
import { LoginAttempt } from "../../common/utils/block-failer-login"
import { OAuth2Client } from "google-auth-library"





export class AuthenticationService {
  private readonly userRep: UserRepo;
  private cashService: CashService
  private tokenService: TokenService
  private loginAttempt: LoginAttempt;
  private client: OAuth2Client;
  constructor() {
    this.cashService = cashService
    this.userRep = new UserRepo()
    this.tokenService = new TokenService()
    this.loginAttempt = new LoginAttempt();
    this.client = new OAuth2Client();
  }


  // **** send Email Otp ****//
  async sendEmailOtp({
    email,
    userName,
    subject,
    expires = 120,
    maxtries = 3,
    blockInSecond = 300,
    eventName = 'confirmEmail',
  }: { email: string, userName: string, subject: EmailSubjectEnum, expires?: number, maxtries?: number, blockInSecond?: number, eventName?: "confirmEmail" | "forgotPassword"; }) {
    const existOtp_TTL = await this.cashService.ttl({ key: UserEmailKey({ email, subject }), })

    if (existOtp_TTL > 0) {
      throw new ConflictException(`You can request a new OTP after ${existOtp_TTL} seconds`)
    }

    const oldTrials = await this.cashService.get({ key: UserEmailTrialsKey({ email, subject }) }) ?? 0
    const remainingTime = await this.cashService.ttl({ key: UserEmailTrialsKey({ email, subject }) });

    if (oldTrials >= maxtries) {
      throw new TooManyRequestsException(`Maximum OTP attempts reached. Please try again after ${remainingTime} minute(s).`);
    }
    const otp = cteateOTP();
    await this.cashService.set({
      key: UserEmailKey({ email, subject }),
      value: await hash({
        plaintext: otp.toString()
      }),
      ttl: expires
    })

    const currentTrials = await this.cashService.incrBY({
      key: UserEmailTrialsKey({ email, subject }),
    })

    if (currentTrials == maxtries) {
      await this.cashService.expire({ key: UserEmailTrialsKey({ email, subject }), ttl: blockInSecond })
    }
    emailEvent.emit(eventName, {
      recipient: { to: email },
      subject,
      data: { code: otp, userName }
    })

  }

  // **** SignUp ****//
  signUp = async ({ userName, email, role, phone, password, gender, confirmPassword, DOB }: SignUpDto['body']): Promise<IUser> => {

    const user = await this.userRep.findOne({
      filter: {
        email
      }
    })

    if (user) {
      throw new ConflictException('Email already exists.')
    }
    const account: Huser = await this.userRep.createOne({
      data: {
        userName,
        email,
        role,
        phone: encrypt(phone),
        password: hash({ plaintext: password }),
        gender,
        DOB,
        confirmPassword
      }
    })
    await this.sendEmailOtp({ email, userName, subject: EmailSubjectEnum.CONFIRM_EMAIL })
    return account.toObject() as IUser
  }


  // ******* verify Google ************ //



  // VerifyGoogle Account
  async verifyGoogle(idToken: string): Promise<TokenPayload> {
    const ticket = await this.client.verifyIdToken({
      idToken,
      audience: WEB_CLIENT_IDS,
    });
    const payload = ticket.getPayload();

    if (!payload?.email_verified) {
      throw new BadRequestException('email is not verified')
    }

    return payload
  }

  // ******* Google SignUp ************ //
  async signUpWithGamail({ idToken }: { idToken: string }, issuer: string) {
    const { name, email, picture } = await this.verifyGoogle(idToken);
    console.log({ name, email, picture });

    const accountExist = await this.userRep.findOne({

      filter: { email: email as string },
    })

    if (accountExist) {

      if (accountExist.provider !== ProviderEnum.GOOGLE) {
        throw new ConflictException(' Invalid Account Provider')
      }

      return { status: 200, data: await this.tokenService.createTokenCredintials(accountExist, issuer) }
    }

    // Create new Account
    const user = await this.userRep.createOne({
      data: {
        userName: name,
        email,
        confirmEmail: new Date(),
        image: picture,
        provider: ProviderEnum.GOOGLE
      }
    })

    return { status: 201, data: await this.tokenService.createTokenCredintials(user, issuer) }

  }


  // *************** login ***************

  async signIn({ email, password }: SignInDto['body'], issuer: string) {


    // Check Block
    await this.loginAttempt.checkEmailBlock({ email });

    const account = await this.userRep.findOne({
      filter: {
        email,
        provider: ProviderEnum.SYSTEM,
        confirmEmail: { $exists: true },
      }
    })

    if (!account) {
      await this.loginAttempt.recordFailedAttempt({
        email,
      });
      throw new UnauthorizedException('Invalid email or password')
    }

    const match = await compare({ plaintext: password, cipherText: account.password });

    if (!match) {
      throw new UnauthorizedException('Invalid email or password')
    }

    if (!account.confirmEmail) {
      throw new UnauthorizedException('Your Email is not Confirmed');
    }

    // Reset Trials After Successful Login
    await this.loginAttempt.resetAttempts({
      email,
    });

    return await this.tokenService.createTokenCredintials(account, issuer)

  }

  // *************** Rotate Token ***************
  async rotateToken({
    payload,
    user,
    issuer
  }: {
    payload: JwtPayload;
    user: HydratedDocument<IUser>;
    issuer: string;
  }): Promise<{
    access_Token: string;
    refresh_Token: string;
  }> {

    // Check issued at
    if (typeof payload.iat !== "number") {
      throw new UnauthorizedException("Invalid token issued time");
    }

    // Calculate access token expiration time
    const accessExpiredAtMs =
      (payload.iat + ACCESS_EXPIRES_IN) * 1000;

    // Check access token expiration
    if (Date.now() < accessExpiredAtMs) {
      throw new BadRequestException("Access token is still valid");
    }

    return await this.tokenService.createTokenCredintials(
      user,
      issuer
    );
  }


  // *************** Confirm Email ***************
  async confirmEmail({ email, otp }: { email: string, otp: string }) {

    const user = await this.userRep.findOne({

      filter: {
        email,
        confirmEmail: { $exists: false },
        provider: ProviderEnum.SYSTEM
      },
    })

    if (!user) {
      throw new BadRequestException("invalid account")
    }

    const isOTPValid = await this.cashService.get({
      key: UserEmailKey({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL }),
    })

    if (!isOTPValid || !(await compare({ plaintext: otp, cipherText: isOTPValid }))) {
      throw new ConflictException("invalid OTP")
    }

    await this.userRep.updateOne({
      update: {
        confirmEmail: Date.now(),
      },
      filter: {
        email,
      },
    })

    await this.cashService.del({
      key: await this.cashService.keys({
        prefix: UserEmailKey({ email, subject: EmailSubjectEnum.CONFIRM_EMAIL })
      }),
    })

    return


  }

  // *************** ResendConfirmEmail ********
  async resendConfirmEmail({ email }: { email: string }) {

    const user = await this.userRep.findOne({

      filter: {
        email,
        confirmEmail: { $exists: false },
        provider: ProviderEnum.SYSTEM
      },
    })

    if (!user) {
      throw new ConflictException("Your email is already confirmed or invalid account")
    }

    await this.sendEmailOtp({ email, userName: user.userName ?? "there", subject: EmailSubjectEnum.CONFIRM_EMAIL, eventName: 'confirmEmail' })

    return


  }

  // Forgot Password
  async forgotPassword({ email }: { email: string }) {

    const user = await this.userRep.findOne({

      filter: {
        email,
        confirmEmail: { $exists: true },
        provider: ProviderEnum.SYSTEM
      },
    })

    if (!user) {
      throw new BadRequestException("invalid account")
    }


    await this.sendEmailOtp({
      email,
      userName: user.userName ?? 'hady',
      subject: EmailSubjectEnum.FORGOT_PASSWORD,
      eventName: 'forgotPassword',
    });

    return


  }

  // *************** verify Password *********
  async verifyPassword({ email, otp }: { email: string, otp: string }) {

    const user = await this.userRep.findOne({

      filter: {
        email,
        confirmEmail: { $exists: true },
        provider: ProviderEnum.SYSTEM
      },
    })

    if (!user) {
      throw new BadRequestException("invalid account")
    }

    const isOTPValid = await this.cashService.get({
      key: UserEmailKey({ email, subject: EmailSubjectEnum.FORGOT_PASSWORD }),
    })

    if (!isOTPValid || !(await compare({ plaintext: otp, cipherText: isOTPValid }))) {
      throw new ConflictException("invalid OTP")
    }

    await this.cashService.del({
      key: await this.cashService.keys({
        prefix: UserEmailKey({ email, subject: EmailSubjectEnum.FORGOT_PASSWORD })
      }),
    })

    const resetToken = crypto.randomUUID();

    await this.cashService.set({
      key: resetPasswordKey(resetToken),
      value: email,
      ttl: 300,
    });

    return resetToken


  }

  // *************** Reset Password *********
  async resetPassword({ email, newPassword, resetToken }: { email: string, newPassword: string, resetToken: string }) {
    const key = resetPasswordKey(resetToken);

    const tokenEmail = await this.cashService.get({ key });

    if (!tokenEmail || tokenEmail !== email) {
      throw new BadRequestException('Invalid or expired reset token',);
    }

    const user = await this.userRep.findOne({

      filter: {
        email,
        confirmEmail: { $exists: true },
        provider: ProviderEnum.SYSTEM,
      },
    });

    if (!user) {
      throw new BadRequestException('Invalid account');
    }

    const hashPassword = await hash({
      plaintext: newPassword,
    });

    await this.userRep.updateOne({

      filter: { _id: user._id },
      update: {
        $set: {
          password: hashPassword,
          ChangeAllCredintialTime: new Date(),
        },
      },
    });

    const revokeKeys = await this.cashService.keys({
      prefix: userBaseRevokeTokenKey({ userId: user._id }),
    });

    if (revokeKeys.length) {
      await Promise.all(
        revokeKeys.map((revokeKey) => this.cashService.del({ key: revokeKey }))
      );
    }

    await this.cashService.del({ key });

    return;
  };

  // Logout
  async logOut({
    payload,
    user,
    action = LogOutTypeEnum.LOGOUT_FROM_ONE_DEVICE
  }: {
    payload: IJwtPayload;
    user: HydratedDocument<IUser>;
    action?: LogOutTypeEnum;
  }) {

    switch (action) {
      case LogOutTypeEnum.LOGOUT_FROM_ALL_DEVICES:
        user.ChangeAllCredintialTime = new Date();
        await user.save();
        await this.cashService.del({
          key: await this.cashService.keys({
            prefix: userBaseRevokeTokenKey({ userId: payload.sub })
          })
        })
        break;

      default:
        return await this.tokenService.CreateRevokeToken({ payload })

        break;
    }

  }

}



export default new AuthenticationService()