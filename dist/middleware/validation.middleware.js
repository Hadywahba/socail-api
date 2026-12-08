"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validation = void 0;
const enum_1 = require("../common/enum");
const exceptions_1 = require("../common/exceptions");
const validation = (schema) => {
    return (req, res, next) => {
        const lang = Number(req.headers['accept-language'] ?? enum_1.SystemLanguageEnum.EN);
        const validationResult = schema(lang).safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
        });
        if (!validationResult.success) {
            throw new exceptions_1.BadRequestException("Validation failed", validationResult.error.issues);
        }
        req.validate = validationResult.data;
        next();
    };
};
exports.validation = validation;
