import type { NextFunction, Request, Response } from "express";
import { IError } from "../common/interfaces";





export const globalErrorHandling = (error: IError, req: Request, res: Response, next: NextFunction) => {

    const Status = error.status || 500;

    return res.status(Status).json({
        error_message: error.message || 'Server Error',
        Status,
        errors: error.errors || undefined,
        stack:  error.stack,
        error: 
            error
           ,
    });
};
