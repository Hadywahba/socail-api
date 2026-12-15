import { HydratedDocument, Model } from "mongoose"
import { SignInDto, SignUpDto } from "./dto/authentication.dto"
import { UserRepo } from "../../common/repository"
import { IUser } from "../../common/interfaces"
import { Huser } from "../../DB/model"
import { cashService, CashService } from "../../common/redis"
import { TokenService } from "../../common/token"
import { ACCESS_EXPIRES_IN } from "../../config"
import { BadRequestException, ConflictException, UnauthorizedException } from "../../common/exceptions"
import { JwtPayload } from "jsonwebtoken"
import { compare, encrypt, hash } from "../../common/security"
import { ProviderEnum } from "../../common/enum"





export class AuthenticationService {
  private userRep: UserRepo;
  private cashService: CashService
  private tokenService: TokenService
  constructor() {
    this.cashService = cashService
    this.userRep = new UserRepo()
    this.tokenService = new TokenService()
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
    return account.toObject() as IUser
  }

  // *************** login ***************

  async signIn({ email, password }: SignInDto['body'], issuer: string) {

    const account = await this.userRep.findOne({
      filter: {
        email,
        provider: ProviderEnum.SYSTEM,
      }
    })

    if (!account) {
      throw new UnauthorizedException('Invalid email or password')
    }

    const match = await compare({ plaintext: password, cipherText: account.password });

    if (!match) {
      throw new UnauthorizedException('Invalid email or password')
    }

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
}



export default new AuthenticationService()