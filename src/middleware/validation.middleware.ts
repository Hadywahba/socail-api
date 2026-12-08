import type { NextFunction, Request, Response } from "express";
import { SystemLanguageEnum } from "../common/enum";
import { BadRequestException } from "../common/exceptions";
import { ZodType } from "zod";


export const validation = (    schema: (lang: SystemLanguageEnum) => ZodType) => {

    return  (req:Request, res:Response, next:NextFunction) : void => {
        const lang = Number(req.headers['accept-language'] ?? SystemLanguageEnum.EN);
        // req.language = lang;
        const validationResult = schema(lang).safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
            // files: req.files,
            // file: req.file,
        });
        if (!validationResult.success) {
           throw new BadRequestException(
                    "Validation failed",
                    validationResult.error.issues
                );
        }

        req.validate = validationResult.data;
        next()
    }
}