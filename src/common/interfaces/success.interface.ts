import type { Response } from "express";

export interface IResponse<T = any , z=any> {
    message?: boolean;
    status?: number;
    data?: T;
    extra?: z;
}