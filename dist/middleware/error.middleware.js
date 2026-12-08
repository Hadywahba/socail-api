"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalErrorHandling = void 0;
const globalErrorHandling = (error, req, res, next) => {
    const Status = error.status || 500;
    return res.status(Status).json({
        error_message: error.message || 'Server Error',
        Status,
        errors: error.errors || undefined,
        stack: error.stack,
        error: error,
    });
};
exports.globalErrorHandling = globalErrorHandling;
