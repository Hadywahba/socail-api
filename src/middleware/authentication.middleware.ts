import { NextFunction, Request, Response } from "express";
import { UnauthorizedException } from "../common/exceptions";
import { TokenTypeEnum, RoleEnum } from "../common/enum";
import { HydratedDocument, isValidObjectId } from "mongoose";
import { UserRepo } from "../common/repository";
import { IUser } from "../common/interfaces/user.interface";
import { TokenService } from "../common/token";
import { IJwtPayload } from "../common/interfaces";

declare global {
    namespace Express {
        interface Request {
            user?: HydratedDocument<IUser>;
            payload?: IJwtPayload;
        }
    }
}

export class AuthMiddleware {
    private readonly tokenService: TokenService;

    constructor() {
        this.tokenService = new TokenService()
    }

    // Authentication
    authentication = ({
        tokenType = TokenTypeEnum.ACCESS,
    }: {
        tokenType?: TokenTypeEnum;
    } = {}) => {
        return async (
            req: Request,
            res: Response,
            next: NextFunction
        ): Promise<void> => {

            const { authorization } = req.headers;

            // Check authorization
            if (!authorization) {
                throw new UnauthorizedException(
                    'You are not authenticated.'
                );
            }

            const { payload, user } = await this.tokenService.decodeToken({
                authorization,
                tokenType,
                issuer: `${req.protocol}://${req.host}`
            })


            req.user = user;
            req.payload = payload;
            next();
        };
    };
}

export const authMiddleware = new AuthMiddleware();