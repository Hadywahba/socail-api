import { NextFunction, Request, Response, Router } from "express";
import authService from "./authentication.service"
import { responseFormater, validation } from "../../middleware";
import * as validators from './authentication.validation'

const router = Router({ caseSensitive: true, strict: true });

router.post('/signup', validation(validators.signUp) , responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const data = await authService.signUp(req.validate.body)
        return { status: 200 , data }
    }
))




export default router