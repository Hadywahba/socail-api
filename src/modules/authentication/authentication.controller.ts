import { NextFunction, Request, Response, Router } from "express";
import authService from "./authentication.service"
import { authMiddleware, responseFormater, validation } from "../../middleware";
import * as validators from './authentication.validation'
import { TokenTypeEnum } from "../../common/enum";

const router = Router({ caseSensitive: true, strict: true });

router.post('/signup', validation(validators.signUp), responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const data = await authService.signUp(req.validate.body)
        return { status: 201, data }
    }
))

router.post('/login', validation(validators.login), responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const data = await authService.signIn(req.validate.body, `${req.protocol}://${req.host}`)
        return { status: 200, data }
    }
))

router.post('/rotateToken', authMiddleware.authentication({
    tokenType: TokenTypeEnum.REFRESH
}), responseFormater(
    async (req: Request, res: Response, next: NextFunction) => {
        const data = await authService.rotateToken({
            payload: req.payload!,
            user: req.user!,
            issuer: `${req.protocol}://${req.host}`
        })
        return { status: 200, data }
    }
))




export default router