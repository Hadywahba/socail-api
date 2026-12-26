
import { CorsOptions } from "cors";
import { CORS_LIST } from "../../../config";
import { BadRequestException } from "../../exceptions";

export const corsOptions = (): CorsOptions => {
    const white_list = CORS_LIST.split(",").map(
        (origin) => origin.trim()
    );

    return {
        origin: (origin, callback) => {
            if (!origin || white_list.includes(origin)) {
                return callback(null, true);
            }

            return callback(
                new BadRequestException("Not Allowed By CORS")
            );
        },
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    };
};