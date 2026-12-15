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
class AuthenticationService {
    userRep;
    cashService;
    tokenService;
    constructor() {
        this.cashService = redis_1.cashService;
        this.userRep = new repository_1.UserRepo();
        this.tokenService = new token_1.TokenService();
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
        return account.toObject();
    };
    async signIn({ email, password }, issuer) {
        const account = await this.userRep.findOne({
            filter: {
                email,
                provider: enum_1.ProviderEnum.SYSTEM,
            }
        });
        if (!account) {
            throw new exceptions_1.UnauthorizedException('Invalid email or password');
        }
        const match = await (0, security_1.compare)({ plaintext: password, cipherText: account.password });
        if (!match) {
            throw new exceptions_1.UnauthorizedException('Invalid email or password');
        }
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
}
exports.AuthenticationService = AuthenticationService;
exports.default = new AuthenticationService();
