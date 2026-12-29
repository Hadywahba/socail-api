
import { responseFormater, authMiddleware } from "../../middleware";
import { NextFunction, Request, Response, Router } from "express";
import userService from "./user.service";
const router = Router({ caseSensitive: true, strict: true });

// get user
router.get('/profile', authMiddleware.authentication(), responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const data = await userService.profile({
            user: req.user
        })
        return { status: 200, data }
    }
))

// Get all Users
router.get('/all-users', authMiddleware.authentication(), responseFormater(
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const data = await userService.allUsers()
        return { status: 200, data , messages:'fetch succ' }
    }
))

export default router