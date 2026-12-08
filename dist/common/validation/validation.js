"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generalFields = void 0;
const zod_1 = __importDefault(require("zod"));
const mongoose_1 = __importDefault(require("mongoose"));
const enum_1 = require("../enum");
const validatin_message_1 = require("../utils/validatin.message");
const matchFields = ({ original, data, copy, ctx, lang }) => {
    if (data[original] !== data[copy]) {
        ctx.addIssue({
            code: 'custom',
            path: [copy],
            message: (0, validatin_message_1.getValidationMessage)(lang, 112),
        });
    }
};
const passwordSchema = (lang) => zod_1.default
    .string()
    .nonempty((0, validatin_message_1.getValidationMessage)(lang, 106))
    .min(8, (0, validatin_message_1.getValidationMessage)(lang, 107))
    .regex(/[A-Z]/, (0, validatin_message_1.getValidationMessage)(lang, 108))
    .regex(/[a-z]/, (0, validatin_message_1.getValidationMessage)(lang, 109))
    .regex(/[0-9]/, (0, validatin_message_1.getValidationMessage)(lang, 110))
    .regex(/[!@#$%^&*]/, (0, validatin_message_1.getValidationMessage)(lang, 111));
exports.generalFields = {
    userName: (lang) => zod_1.default
        .string()
        .trim()
        .min(2, (0, validatin_message_1.getValidationMessage)(lang, 102))
        .nonempty((0, validatin_message_1.getValidationMessage)(lang, 103)),
    email: (lang) => zod_1.default.email({
        error: (issue) => !issue.input
            ? (0, validatin_message_1.getValidationMessage)(lang, 105)
            : (0, validatin_message_1.getValidationMessage)(lang, 104),
    }),
    phone: (lang) => zod_1.default.e164({
        error: (issue) => !issue.input
            ? (0, validatin_message_1.getValidationMessage)(lang, 118)
            : (0, validatin_message_1.getValidationMessage)(lang, 119),
    }),
    password: passwordSchema,
    otp: (lang) => zod_1.default.string()
        .nonempty((0, validatin_message_1.getValidationMessage)(lang, 122))
        .regex(/^\d{4}$/, {
        error: (0, validatin_message_1.getValidationMessage)(lang, 121),
    }),
    confirmPassword: (lang) => zod_1.default.string().nonempty((0, validatin_message_1.getValidationMessage)(lang, 106)),
    id: (lang) => zod_1.default.string().refine((data) => { return mongoose_1.default.Types.ObjectId.isValid(data); }, (0, validatin_message_1.getValidationMessage)(lang, 106)),
    gender: (lang) => zod_1.default.enum(enum_1.GenderEnum, {
        error: (0, validatin_message_1.getValidationMessage)(lang, 117),
    }).default(enum_1.GenderEnum.MALE),
    file: (lang) => zod_1.default.strictObject({
        fieldname: zod_1.default.string(),
        originalname: zod_1.default.string(),
        encoding: zod_1.default.string(),
        mimetype: zod_1.default.string(),
        size: zod_1.default.number(),
        buffer: zod_1.default.instanceof(Buffer),
    }),
    matchFields,
};
