"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.resetPassword = exports.verifyPassword = exports.forgetPassword = exports.resndConfirmEmail = exports.confirmEmail = exports.signUp = exports.login = exports.loginSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const enum_1 = require("../../common/enum");
const validation_1 = require("../../common/validation");
const utils_1 = require("../../common/utils");
const loginSchema = (lang) => zod_1.default.strictObject({
    email: validation_1.generalFields.email(lang),
    password: validation_1.generalFields.password(lang),
});
exports.loginSchema = loginSchema;
const login = (lang) => zod_1.default.object({
    body: (0, exports.loginSchema)(lang),
});
exports.login = login;
const signUp = (lang) => zod_1.default.object({
    body: (0, exports.loginSchema)(lang)
        .safeExtend({
        userName: validation_1.generalFields.userName(lang),
        confirmPassword: validation_1.generalFields.confirmPassword(lang),
        DOB: zod_1.default.iso.date({
            error: (issue) => !issue.input
                ? (0, utils_1.getValidationMessage)(lang, 114)
                : (0, utils_1.getValidationMessage)(lang, 115),
        }),
        role: zod_1.default
            .enum(enum_1.RoleEnum, {
            error: (0, utils_1.getValidationMessage)(lang, 116),
        })
            .default(enum_1.RoleEnum.User),
        gender: validation_1.generalFields.gender(lang),
        phone: validation_1.generalFields.phone(lang),
    })
        .superRefine((data, ctx) => {
        validation_1.generalFields.matchFields({
            original: 'password',
            copy: 'confirmPassword',
            data,
            ctx,
            lang,
        });
        const nameParts = data.userName.split(/\s+/);
        if (nameParts.length < 2) {
            ctx.addIssue({
                code: 'custom',
                path: ['userName'],
                message: (0, utils_1.getValidationMessage)(lang, 113),
            });
        }
    }),
});
exports.signUp = signUp;
const confirmEmail = (lang) => zod_1.default.object({
    body: (0, exports.loginSchema)(lang).pick({
        email: true
    }).extend({
        otp: validation_1.generalFields.otp(lang),
    }),
});
exports.confirmEmail = confirmEmail;
const resndConfirmEmail = (lang) => zod_1.default.object({
    body: (0, exports.loginSchema)(lang).pick({
        email: true
    })
});
exports.resndConfirmEmail = resndConfirmEmail;
const forgetPassword = (lang) => zod_1.default.object({
    body: (0, exports.loginSchema)(lang).pick({
        email: true
    })
});
exports.forgetPassword = forgetPassword;
const verifyPassword = (lang) => zod_1.default.object({
    body: (0, exports.loginSchema)(lang).pick({
        email: true
    }).extend({
        otp: validation_1.generalFields.otp(lang),
    }),
});
exports.verifyPassword = verifyPassword;
const resetPassword = (lang) => zod_1.default.object({
    body: (0, exports.loginSchema)(lang).pick({
        email: true
    }).extend({
        newPassword: validation_1.generalFields.password(lang),
        resetToken: zod_1.default.string().min(1),
    })
});
exports.resetPassword = resetPassword;
const logout = (lang) => zod_1.default.object({
    body: zod_1.default.object({
        action: zod_1.default.enum(enum_1.LogOutTypeEnum)
            .default(enum_1.LogOutTypeEnum.LOGOUT_FROM_ONE_DEVICE)
    })
});
exports.logout = logout;
