"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthenticationService = void 0;
const repository_1 = require("../../common/repository");
const redis_1 = require("../../common/redis");
const token_1 = require("../../common/token");
const config_1 = require("../../config");
const exceptions_1 = require("../../common/exceptions");
const security_1 = require("../../common/security");
const enum_1 = require("../../common/enum");
const otp_1 = require("../../common/utils/otp");
const keys_1 = require("../../common/keys");
const events_1 = require("../../common/events");
const block_failer_login_1 = require("../../common/utils/block-failer-login");
const google_auth_library_1 = require("google-auth-library");
class AuthenticationService {
    userRep;
    cashService;
    tokenService;
    loginAttempt;
    client;
    constructor() {
        this.cashService = redis_1.cashService;
        this.userRep = new repository_1.UserRepo();
        this.tokenService = new token_1.TokenService();
        this.loginAttempt = new block_failer_login_1.LoginAttempt();
        this.client = new google_auth_library_1.OAuth2Client();
    }
    async sendEmailOtp({ email, userName, subject, expires = 120, maxtries = 3, blockInSecond = 300, eventName = 'confirmEmail', }) {
        const existOtp_TTL = await this.cashService.ttl({ key: (0, keys_1.UserEmailKey)({ email, subject }), });
        if (existOtp_TTL > 0) {
            throw new exceptions_1.ConflictException(`You can request a new OTP after ${existOtp_TTL} seconds`);
        }
        const oldTrials = await this.cashService.get({ key: (0, keys_1.UserEmailTrialsKey)({ email, subject }) }) ?? 0;
        const remainingTime = await this.cashService.ttl({ key: (0, keys_1.UserEmailTrialsKey)({ email, subject }) });
        if (oldTrials >= maxtries) {
            throw new exceptions_1.TooManyRequestsException(`Maximum OTP attempts reached. Please try again after ${remainingTime} minute(s).`);
        }
        const otp = (0, otp_1.cteateOTP)();
        await this.cashService.set({
            key: (0, keys_1.UserEmailKey)({ email, subject }),
            value: await (0, security_1.hash)({
                plaintext: otp.toString()
            }),
            ttl: expires
        });
        const currentTrials = await this.cashService.incrBY({
            key: (0, keys_1.UserEmailTrialsKey)({ email, subject }),
        });
        if (currentTrials == maxtries) {
            await this.cashService.expire({ key: (0, keys_1.UserEmailTrialsKey)({ email, subject }), ttl: blockInSecond });
        }
        events_1.emailEvent.emit(eventName, {
            recipient: { to: email },
            subject,
            data: { code: otp, userName }
        });
    }
    signUp = async ({ userName, email, role, phone, password, gender, confirmPassword, DOB }) => {
        const user = await this.userRep.findOne({
            filter: {
                email
            }
        });
        if (user) {
            throw new exceptions_1.ConflictException('Email already exists.');
        }
        const account = await this.userRep.createOne({
            data: {
                userName,
                email,
                role,
                phone: (0, security_1.encrypt)(phone),
                password: (0, security_1.hash)({ plaintext: password }),
                gender,
                DOB,
                confirmPassword
            }
        });
        await this.sendEmailOtp({ email, userName, subject: enum_1.EmailSubjectEnum.CONFIRM_EMAIL });
        return account.toObject();
    };
    async verifyGoogle(idToken) {
        const ticket = await this.client.verifyIdToken({
            idToken,
            audience: config_1.WEB_CLIENT_IDS,
        });
        const payload = ticket.getPayload();
        if (!payload?.email_verified) {
            throw new exceptions_1.BadRequestException('email is not verified');
        }
        return payload;
    }
    async signUpWithGamail({ idToken }, issuer) {
        const { name, email, picture } = await this.verifyGoogle(idToken);
        console.log({ name, email, picture });
        const accountExist = await this.userRep.findOne({
            filter: { email: email },
        });
        if (accountExist) {
            if (accountExist.provider !== enum_1.ProviderEnum.GOOGLE) {
                throw new exceptions_1.ConflictException(' Invalid Account Provider');
            }
            return { status: 200, data: await this.tokenService.createTokenCredintials(accountExist, issuer) };
        }
        const user = await this.userRep.createOne({
            data: {
                userName: name,
                email,
                confirmEmail: new Date(),
                image: picture,
                provider: enum_1.ProviderEnum.GOOGLE
            }
        });
        return { status: 201, data: await this.tokenService.createTokenCredintials(user, issuer) };
    }
    async signIn({ email, password }, issuer) {
        await this.loginAttempt.checkEmailBlock({ email });
        const account = await this.userRep.findOne({
            filter: {
                email,
                provider: enum_1.ProviderEnum.SYSTEM,
                confirmEmail: { $exists: true },
            }
        });
        if (!account) {
            await this.loginAttempt.recordFailedAttempt({
                email,
            });
            throw new exceptions_1.UnauthorizedException('Invalid email or password');
        }
        const match = await (0, security_1.compare)({ plaintext: password, cipherText: account.password });
        if (!match) {
            throw new exceptions_1.UnauthorizedException('Invalid email or password');
        }
        if (!account.confirmEmail) {
            throw new exceptions_1.UnauthorizedException('Your Email is not Confirmed');
        }
        await this.loginAttempt.resetAttempts({
            email,
        });
        return await this.tokenService.createTokenCredintials(account, issuer);
    }
    async rotateToken({ payload, user, issuer }) {
        if (typeof payload.iat !== "number") {
            throw new exceptions_1.UnauthorizedException("Invalid token issued time");
        }
        const accessExpiredAtMs = (payload.iat + config_1.ACCESS_EXPIRES_IN) * 1000;
        if (Date.now() < accessExpiredAtMs) {
            throw new exceptions_1.BadRequestException("Access token is still valid");
        }
        return await this.tokenService.createTokenCredintials(user, issuer);
    }
    async confirmEmail({ email, otp }) {
        const user = await this.userRep.findOne({
            filter: {
                email,
                confirmEmail: { $exists: false },
                provider: enum_1.ProviderEnum.SYSTEM
            },
        });
        if (!user) {
            throw new exceptions_1.BadRequestException("invalid account");
        }
        const isOTPValid = await this.cashService.get({
            key: (0, keys_1.UserEmailKey)({ email, subject: enum_1.EmailSubjectEnum.CONFIRM_EMAIL }),
        });
        if (!isOTPValid || !(await (0, security_1.compare)({ plaintext: otp, cipherText: isOTPValid }))) {
            throw new exceptions_1.ConflictException("invalid OTP");
        }
        await this.userRep.updateOne({
            update: {
                confirmEmail: Date.now(),
            },
            filter: {
                email,
            },
        });
        await this.cashService.del({
            key: await this.cashService.keys({
                prefix: (0, keys_1.UserEmailKey)({ email, subject: enum_1.EmailSubjectEnum.CONFIRM_EMAIL })
            }),
        });
        return;
    }
    async resendConfirmEmail({ email }) {
        const user = await this.userRep.findOne({
            filter: {
                email,
                confirmEmail: { $exists: false },
                provider: enum_1.ProviderEnum.SYSTEM
            },
        });
        if (!user) {
            throw new exceptions_1.ConflictException("Your email is already confirmed or invalid account");
        }
        await this.sendEmailOtp({ email, userName: user.userName ?? "there", subject: enum_1.EmailSubjectEnum.CONFIRM_EMAIL, eventName: 'confirmEmail' });
        return;
    }
    async forgotPassword({ email }) {
        const user = await this.userRep.findOne({
            filter: {
                email,
                confirmEmail: { $exists: true },
                provider: enum_1.ProviderEnum.SYSTEM
            },
        });
        if (!user) {
            throw new exceptions_1.BadRequestException("invalid account");
        }
        await this.sendEmailOtp({
            email,
            userName: user.userName ?? 'hady',
            subject: enum_1.EmailSubjectEnum.FORGOT_PASSWORD,
            eventName: 'forgotPassword',
        });
        return;
    }
    async verifyPassword({ email, otp }) {
        const user = await this.userRep.findOne({
            filter: {
                email,
                confirmEmail: { $exists: true },
                provider: enum_1.ProviderEnum.SYSTEM
            },
        });
        if (!user) {
            throw new exceptions_1.BadRequestException("invalid account");
        }
        const isOTPValid = await this.cashService.get({
            key: (0, keys_1.UserEmailKey)({ email, subject: enum_1.EmailSubjectEnum.FORGOT_PASSWORD }),
        });
        if (!isOTPValid || !(await (0, security_1.compare)({ plaintext: otp, cipherText: isOTPValid }))) {
            throw new exceptions_1.ConflictException("invalid OTP");
        }
        await this.cashService.del({
            key: await this.cashService.keys({
                prefix: (0, keys_1.UserEmailKey)({ email, subject: enum_1.EmailSubjectEnum.FORGOT_PASSWORD })
            }),
        });
        const resetToken = crypto.randomUUID();
        await this.cashService.set({
            key: (0, keys_1.resetPasswordKey)(resetToken),
            value: email,
            ttl: 300,
        });
        return resetToken;
    }
    async resetPassword({ email, newPassword, resetToken }) {
        const key = (0, keys_1.resetPasswordKey)(resetToken);
        const tokenEmail = await this.cashService.get({ key });
        if (!tokenEmail || tokenEmail !== email) {
            throw new exceptions_1.BadRequestException('Invalid or expired reset token');
        }
        const user = await this.userRep.findOne({
            filter: {
                email,
                confirmEmail: { $exists: true },
                provider: enum_1.ProviderEnum.SYSTEM,
            },
        });
        if (!user) {
            throw new exceptions_1.BadRequestException('Invalid account');
        }
        const hashPassword = await (0, security_1.hash)({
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
            prefix: (0, keys_1.userBaseRevokeTokenKey)({ userId: user._id }),
        });
        if (revokeKeys.length) {
            await Promise.all(revokeKeys.map((revokeKey) => this.cashService.del({ key: revokeKey })));
        }
        await this.cashService.del({ key });
        return;
    }
    ;
    async logOut({ payload, user, action = enum_1.LogOutTypeEnum.LOGOUT_FROM_ONE_DEVICE }) {
        switch (action) {
            case enum_1.LogOutTypeEnum.LOGOUT_FROM_ALL_DEVICES:
                user.ChangeAllCredintialTime = new Date();
                await user.save();
                await this.cashService.del({
                    key: await this.cashService.keys({
                        prefix: (0, keys_1.userBaseRevokeTokenKey)({ userId: payload.sub })
                    })
                });
                break;
            default:
                return await this.tokenService.CreateRevokeToken({ payload });
                break;
        }
    }
}
exports.AuthenticationService = AuthenticationService;
exports.default = new AuthenticationService();
