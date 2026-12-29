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

// Sign up With Google
router.post('/signup-gmail', responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const { data, status } = await authService.signUpWithGamail(req.body, `${req.protocol}://${req.host}`)
        return { status, data }
    }
))

// confirm-email
router.patch('/confirm-email', validation(validators.confirmEmail), responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const data = await authService.confirmEmail(req.validate.body)
        return { status: 200, message: "Your account has been verified successfully." }
    }
))

// resend-confirm-email
router.post('/resend-confirm-email', validation(validators.resndConfirmEmail), responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const data = await authService.resendConfirmEmail(req.validate.body)
        return { status: 200, message: "Verification code has been resent successfully." }
    }
))

router.post('/login', validation(validators.login), responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const data = await authService.signIn(req.validate.body, `${req.protocol}://${req.host}`)
        return { status: 200, data, message: "Login Success" }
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

// Forgot Password
router.post('/forgot-password', validation(validators.forgetPassword), responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const data = await authService.forgotPassword(req.validate.body)
        return { status: 200, data }
    }
))


// Verify Password
router.post('/verify-password', validation(validators.verifyPassword), responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const data = await authService.verifyPassword(req.validate.body)
        return { status: 201, data }
    }
))

// Reset Password
router.post('/reset-password', validation(validators.resetPassword), responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const data = await authService.resetPassword(req.validate.body)
        return { status: 201, data }
    }
))

// Logout
router.post('/logout',
    authMiddleware.authentication(), validation(validators.logout), responseFormater(
        async (req: Request, res: Response, next: NextFunction): Promise<any> => {
            const data = await authService.logOut({
                payload: req.payload!,
                user: req.user!,
                action: req.validate.body.action
            })
            return { status: 201, data }
        }
    ))





export default router