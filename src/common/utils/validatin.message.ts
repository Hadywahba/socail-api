import { SystemLanguageEnum } from "../enum";
import ar from "../locales/ar.json";
import en from "../locales/en.json";

const validationMessage: Partial<
    Record<SystemLanguageEnum, Record<string, string>>
> = {
    [SystemLanguageEnum.AR]: ar.validation,
    [SystemLanguageEnum.EN]: en.validation,
};

export const getValidationMessage = (
    lang: SystemLanguageEnum = SystemLanguageEnum.EN,
    code: number
): string => {
    return (
        validationMessage[lang]?.[String(code)] ??
        validationMessage[SystemLanguageEnum.EN]?.[String(code)] ??
        "Invalid input"
    );
};