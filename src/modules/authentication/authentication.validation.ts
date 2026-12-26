
import z from 'zod';
import { LogOutTypeEnum, RoleEnum, SystemLanguageEnum } from '../../common/enum';
import { generalFields } from '../../common/validation';
import { getValidationMessage } from '../../common/utils';



export const loginSchema = (lang: SystemLanguageEnum) =>
    z.strictObject({
        email: generalFields.email(lang),
        password: generalFields.password(lang),
    });

export const login = (lang: SystemLanguageEnum) =>
    z.object({
        body: loginSchema(lang),
    });


export const signUp = (lang: SystemLanguageEnum) =>
    z.object({
        body: loginSchema(lang)
            .safeExtend({
                userName: generalFields.userName(lang),
                confirmPassword: generalFields.confirmPassword(lang),
                DOB: z.iso.date({
                    error: (issue) =>
                        !issue.input
                            ? getValidationMessage(lang, 114)
                            : getValidationMessage(lang, 115),
                }),

                role: z
                    .enum(RoleEnum, {
                        error: getValidationMessage(lang, 116),
                    })
                    .default(RoleEnum.User),

                gender: generalFields.gender(lang),
                phone: generalFields.phone(lang),
            })
            .superRefine((data, ctx) => {
                generalFields.matchFields({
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
                        message: getValidationMessage(lang, 113),
                    });
                }
            }),
    });

export const confirmEmail = (lang: SystemLanguageEnum) => z.object({
    body: loginSchema(lang).pick({
        email: true
    }).extend({
        otp: generalFields.otp(lang),
    }),
})

export const resndConfirmEmail = (lang: SystemLanguageEnum) => z.object({
    body: loginSchema(lang).pick({
        email: true
    })
})

export const forgetPassword = (lang: SystemLanguageEnum) => z.object({
    body: loginSchema(lang).pick({
        email: true
    })
})

export const verifyPassword = (lang: SystemLanguageEnum) => z.object({
    body: loginSchema(lang).pick({
        email: true
    }).extend({
        otp: generalFields.otp(lang),
    }),
})

export const resetPassword = (lang: SystemLanguageEnum) => z.object({
    body: loginSchema(lang).pick({
        email: true
    }).extend({
        newPassword: generalFields.password(lang),
        resetToken: z.string().min(1),
    })
})

export const logout = (lang: SystemLanguageEnum) =>
    z.object({
        body: z.object({
            action: z.enum(LogOutTypeEnum)
                .default(LogOutTypeEnum.LOGOUT_FROM_ONE_DEVICE)
        })
    });



