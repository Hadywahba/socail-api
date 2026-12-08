"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getValidationMessage = void 0;
const enum_1 = require("../enum");
const ar_json_1 = __importDefault(require("../locales/ar.json"));
const en_json_1 = __importDefault(require("../locales/en.json"));
const validationMessage = {
    [enum_1.SystemLanguageEnum.AR]: ar_json_1.default.validation,
    [enum_1.SystemLanguageEnum.EN]: en_json_1.default.validation,
};
const getValidationMessage = (lang = enum_1.SystemLanguageEnum.EN, code) => {
    return (validationMessage[lang]?.[String(code)] ??
        validationMessage[enum_1.SystemLanguageEnum.EN]?.[String(code)] ??
        "Invalid input");
};
exports.getValidationMessage = getValidationMessage;
