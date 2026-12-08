
import z from 'zod';
import mongoose from 'mongoose';
import { GenderEnum, SystemLanguageEnum } from '../enum';
import { getValidationMessage } from '../utils/validatin.message';



const matchFields = ({ original, data, copy, ctx, lang }:{ original:string, data:any, copy:string, ctx:z.RefinementCtx, lang?:SystemLanguageEnum }) => {
    if (data[original] !== data[copy]) {
        ctx.addIssue({
            code: 'custom',
            path: [copy],
            message: getValidationMessage(lang!, 112),
        });
    }
};

const passwordSchema = (lang:SystemLanguageEnum) =>
    z
        .string()
        .nonempty(getValidationMessage(lang, 106))
        .min(8, getValidationMessage(lang, 107))
        .regex(/[A-Z]/, getValidationMessage(lang, 108))
        .regex(/[a-z]/, getValidationMessage(lang, 109))
        .regex(/[0-9]/, getValidationMessage(lang, 110))
        .regex(/[!@#$%^&*]/, getValidationMessage(lang, 111));

export const generalFields = {
    userName: (lang:SystemLanguageEnum) =>
        z
            .string()
            .trim()
            .min(2, getValidationMessage(lang, 102))
            .nonempty(getValidationMessage(lang, 103)),

    email: (lang:SystemLanguageEnum) =>
        z.email({
            error: (issue) =>
                !issue.input
                    ? getValidationMessage(lang, 105)
                    : getValidationMessage(lang, 104),
        }),

    phone: (lang:SystemLanguageEnum) =>
        z.e164({
            error: (issue) =>
                !issue.input
                    ? getValidationMessage(lang, 118)
                    : getValidationMessage(lang, 119),
        }),

    password: passwordSchema,

    otp: (lang:SystemLanguageEnum) =>
        z.string()
            .nonempty(getValidationMessage(lang, 122))
            .regex(/^\d{4}$/, {
                error: getValidationMessage(lang, 121),
            }),

    confirmPassword: (lang:SystemLanguageEnum) =>
        z.string().nonempty(getValidationMessage(lang, 106)),

    id: (lang:SystemLanguageEnum) =>
        z.string().refine((data) => { return mongoose.Types.ObjectId.isValid(data) }, getValidationMessage(lang, 106)),

    gender: (lang:SystemLanguageEnum) =>
        z.enum(GenderEnum, {
            error: getValidationMessage(lang, 117),
        }).default(GenderEnum.MALE),

    file: (lang:SystemLanguageEnum) =>
        z.strictObject({
            fieldname: z.string(),
            originalname: z.string(),
            encoding: z.string(),
            mimetype: z.string(),
            size: z.number(),
            buffer: z.instanceof(Buffer),
        }),


    matchFields,
};
