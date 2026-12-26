import { JwtPayload } from "jsonwebtoken";
import { Types } from "mongoose";

export interface IJwtPayload extends JwtPayload {
    sub: string;
    jti: string;
    iat: number;
    exp: number;

}