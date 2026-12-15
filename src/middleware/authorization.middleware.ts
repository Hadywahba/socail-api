import {
    ForbiddenException,
    UnauthorizedException
} from "../common/exceptions";
import { NextFunction, Request, Response } from "express";
import { RoleEnum } from "../common/enum";

export const authorizationMiddleware = (
    accessRoles: RoleEnum[] = []
) => {
    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        if (!req.user) {
            throw new UnauthorizedException(
                "You are not authenticated"
            );
        }

        if (!accessRoles.includes(req.user.role)) {
            throw new ForbiddenException(
                "You are not authorized to access this resource"
            );
        }

        next();
    };
};