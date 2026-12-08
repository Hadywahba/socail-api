"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GatewayTimeoutException = exports.ServiceUnavailableException = exports.BadGatewayException = exports.InternalServerErrorException = exports.TooManyRequestsException = exports.UnprocessableEntityException = exports.ConflictException = exports.MethodNotAllowedException = exports.NotFoundException = exports.ForbiddenException = exports.UnauthorizedException = exports.BadRequestException = void 0;
const application_exception_1 = require("./application.exception");
class BadRequestException extends application_exception_1.ApplicationException {
    constructor(message = 'Bad Request', cause, errors) {
        super(message, 400, errors, cause);
    }
}
exports.BadRequestException = BadRequestException;
class UnauthorizedException extends application_exception_1.ApplicationException {
    constructor(message = 'Unauthorized', cause) {
        super(message, 401, undefined, cause);
    }
}
exports.UnauthorizedException = UnauthorizedException;
class ForbiddenException extends application_exception_1.ApplicationException {
    constructor(message = 'Forbidden', cause) {
        super(message, 403, undefined, cause);
    }
}
exports.ForbiddenException = ForbiddenException;
class NotFoundException extends application_exception_1.ApplicationException {
    constructor(message = 'Not Found', cause) {
        super(message, 404, undefined, cause);
    }
}
exports.NotFoundException = NotFoundException;
class MethodNotAllowedException extends application_exception_1.ApplicationException {
    constructor(message = 'Method Not Allowed', cause) {
        super(message, 405, undefined, cause);
    }
}
exports.MethodNotAllowedException = MethodNotAllowedException;
class ConflictException extends application_exception_1.ApplicationException {
    constructor(message = 'Conflict', cause) {
        super(message, 409, undefined, cause);
    }
}
exports.ConflictException = ConflictException;
class UnprocessableEntityException extends application_exception_1.ApplicationException {
    constructor(message = 'Unprocessable Entity', cause, errors) {
        super(message, 422, errors, cause);
    }
}
exports.UnprocessableEntityException = UnprocessableEntityException;
class TooManyRequestsException extends application_exception_1.ApplicationException {
    constructor(message = 'Too Many Requests', cause) {
        super(message, 429, undefined, cause);
    }
}
exports.TooManyRequestsException = TooManyRequestsException;
class InternalServerErrorException extends application_exception_1.ApplicationException {
    constructor(message = 'Internal Server Error', cause) {
        super(message, 500, undefined, cause);
    }
}
exports.InternalServerErrorException = InternalServerErrorException;
class BadGatewayException extends application_exception_1.ApplicationException {
    constructor(message = 'Bad Gateway', cause) {
        super(message, 502, undefined, cause);
    }
}
exports.BadGatewayException = BadGatewayException;
class ServiceUnavailableException extends application_exception_1.ApplicationException {
    constructor(message = 'Service Unavailable', cause) {
        super(message, 503, undefined, cause);
    }
}
exports.ServiceUnavailableException = ServiceUnavailableException;
class GatewayTimeoutException extends application_exception_1.ApplicationException {
    constructor(message = 'Gateway Timeout', cause) {
        super(message, 504, undefined, cause);
    }
}
exports.GatewayTimeoutException = GatewayTimeoutException;
