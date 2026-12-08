import type { NextFunction, Request, Response } from "express"
import { IResponse } from "../common/interfaces"


export const responseFormater = (handler: Function) => {
    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ) : Promise<Response | void> => {
        const { status = 200,
            message = true,
            data = undefined,
            extra = undefined
        }: IResponse = await handler(req, res, next) || {}
          if (res.headersSent) return;

        return res.status(status).json({ message, status, data, extra })
    }
}
