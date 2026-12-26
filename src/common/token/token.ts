import jwt, { type VerifyOptions, type Secret, type SignOptions, JwtPayload } from "jsonwebtoken";
import { ACCESS_ADMIN_TOKEN_SIGNATURE, ACCESS_EXPIRES_IN, ACCESS_USER_TOKEN_SIGNATURE, REFRESH_ADMIN_TOKEN_SIGNATURE, REFRESH_EXPIRES_IN, REFRESH_USER_TOKEN_SIGNATURE } from "../../config"
import { RoleEnum, TokenTypeEnum } from "../enum";
import { v4 as uuid } from 'uuid'
import { isValidObjectId, Types } from "mongoose";
import { UserRepo } from "../repository";
import { BadRequestException, UnauthorizedException } from "../exceptions";
import { IJwtPayload, IUser } from "../interfaces";
import { HydratedDocument } from "mongoose";
import { cashService, CashService } from "../redis";
import { revokeTokenKey } from "../keys";
import { ConvertToObjectId } from "../utils";

export class TokenService {
    private readonly userRepository: UserRepo;
    private readonly cashService: CashService

    constructor() {
        this.userRepository = new UserRepo();
        this.cashService = cashService
    }



    // *************** Get Signature Role ***********

    async getSignatureByRole(
        role: RoleEnum = RoleEnum.User,
    ): Promise<{ access: Secret; refresh: Secret }> {
        let signature: { access: Secret; refresh: Secret };

        switch (role) {
            case RoleEnum.Admin:
                signature = {
                    access: ACCESS_ADMIN_TOKEN_SIGNATURE,
                    refresh: REFRESH_ADMIN_TOKEN_SIGNATURE,
                };
                break;

            default:
                signature = {
                    access: ACCESS_USER_TOKEN_SIGNATURE,
                    refresh: REFRESH_USER_TOKEN_SIGNATURE,
                };
                break;
        }

        return signature;
    }

    // *************** Signature Role ***************
    async getSignature({
        tokenType = TokenTypeEnum.ACCESS,
        role = RoleEnum.User,
    }: {
        tokenType: TokenTypeEnum;
        role: RoleEnum;
    }): Promise<Secret> {
        const signatures = await this.getSignatureByRole(role);

        return tokenType === TokenTypeEnum.ACCESS
            ? signatures.access
            : signatures.refresh;
    }

    // *************** Generate token ***************
    async generateToken({
        payload = {},
        signature = ACCESS_USER_TOKEN_SIGNATURE,
        options = {},
    }: {
        payload: string | Buffer | object;
        signature?: Secret;
        options?: SignOptions;
    }): Promise<string> {
        return jwt.sign(payload, signature, options);
    }

    // *************** Verify token *****************
    async verifyToken({
        token = '',
        signature = ACCESS_USER_TOKEN_SIGNATURE,
        options = {},
    }: {
        token: string;
        signature?: Secret;
        options?: VerifyOptions;
    }): Promise<JwtPayload | string> {
        return jwt.verify(token, signature, options)
    }

    // *************** decode token *****************
    async decodeToken({ authorization, tokenType, issuer }: { authorization: string; tokenType: TokenTypeEnum; issuer: string; }) {

        // decode
        const decode = jwt.decode(authorization)
        if (!decode || typeof decode === "string" || !decode.aud) {
            throw new BadRequestException("Audience is missing");
        }

        // Get audience
        const audience = Array.isArray(decode.aud)
            ? decode.aud[0]
            : decode.aud;

        // Get and validate role
        let role: RoleEnum;

        switch (audience) {
            case String(RoleEnum.Admin):
                role = RoleEnum.Admin;
                break;

            case String(RoleEnum.User):
                role = RoleEnum.User;
                break;

            default:
                throw new UnauthorizedException("Invalid role");
        }

        // Get signature
        const signature = await this.getSignature({
            tokenType,
            role
        });

        // Verify token
        const payload = await this.verifyToken({
            token: authorization,
            signature,
            options: {
                issuer: issuer,
                audience: String(role),
            }
        });

        // Check payload
        if (
            typeof payload === "string" ||
            !payload.sub ||
            !isValidObjectId(payload.sub)
        ) {
            throw new UnauthorizedException(
                "Invalid authentication token"
            );
        }

        if (await this.cashService.exist({ key: revokeTokenKey({ userId: payload.sub, jti: payload.jti! }) })) {
            throw new UnauthorizedException('Token is revoked , please login again')
        }

        // Find user
        const user = await this.userRepository.findById({
            id: ConvertToObjectId(payload.sub),
            projection: {
                password: 0
            }
        });

        // Check user
        if (!user || user.role !== role) {
            throw new UnauthorizedException(
                "Invalid user account"
            );
        }

        if ((user.ChangeAllCredintialTime?.getTime() ?? 0) > payload.iat! * 1000) {
            throw new BadRequestException(' please login again')
        }

        return { user, payload: payload as IJwtPayload }
    }


    // ************** CreateToken Credintials ********
    async createTokenCredintials(user: HydratedDocument<IUser>, issuer: string): Promise<{
        access_Token: string;
        refresh_Token: string;
    }> {
        const signature = await this.getSignatureByRole(user.role);
        const jwtid: string = uuid();
        const access_Token = await this.generateToken({
            payload: {
                sub: user._id,
                email: user.email
            },
            signature: signature.access,
            options: {
                expiresIn: ACCESS_EXPIRES_IN,
                issuer,
                audience: String(user.role),
                jwtid
            },
        })
        const refresh_Token = await this.generateToken({
            payload: {
                sub: user._id,
                name: user.firstName
            },
            options: {
                expiresIn: REFRESH_EXPIRES_IN,
                issuer,
                audience: String(user.role),
                jwtid
            },

            signature: signature.refresh
        })

        return { access_Token, refresh_Token }
    }

    // ************** Revoke Token ********
    async CreateRevokeToken({ payload }: { payload: IJwtPayload }): Promise<void> {
        // consume time (s) from access
        const timeConsume = (Math.ceil(Date.now() / 1000) - payload.iat)
        const ttl = REFRESH_EXPIRES_IN - timeConsume;

        console.log({
            payload, timeConsume, ttlMinutes: Math.ceil(ttl / 60),
            ttlHours: Math.ceil(ttl / 3600),
            ttlDays: Math.ceil(ttl / 86400),
            ttl
        })

        await this.cashService.set({
            key: revokeTokenKey({ userId: payload.sub, jti: payload.jti }),
            value: `${payload.jti}`,
            ttl
        })
        return
    }
}









































// **************************** Create Token Credintials *********************************



// **************************** Create Token Credintials *********************************