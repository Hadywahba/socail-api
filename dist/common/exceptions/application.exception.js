"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApplicationException = void 0;
class ApplicationException extends Error {
    message;
    status;
    errors;
    cause;
    constructor(message = 'Something went wrong', status = 500, errors, cause) {
        super();
        this.message = message;
        this.status = status;
        this.errors = errors;
        this.cause = cause;
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.ApplicationException = ApplicationException;
