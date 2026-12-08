import { ApplicationException } from "./application.exception";

// 400 - Bad Request
export class BadRequestException extends ApplicationException {
    constructor(
        message: string = 'Bad Request',
        cause?: unknown,
        errors?: string[]
    ) {
        super(message, 400, errors, cause);
    }
}

// 401 - Unauthorized
export class UnauthorizedException extends ApplicationException {
    constructor(
        message: string = 'Unauthorized',
        cause?: unknown
    ) {
        super(message, 401, undefined, cause);
    }
}

// 403 - Forbidden
export class ForbiddenException extends ApplicationException {
    constructor(
        message: string = 'Forbidden',
        cause?: unknown
    ) {
        super(message, 403, undefined, cause);
    }
}

// 404 - Not Found
export class NotFoundException extends ApplicationException {
    constructor(
        message: string = 'Not Found',
        cause?: unknown
    ) {
        super(message, 404, undefined, cause);
    }
}

// 405 - Method Not Allowed
export class MethodNotAllowedException extends ApplicationException {
    constructor(
        message: string = 'Method Not Allowed',
        cause?: unknown
    ) {
        super(message, 405, undefined, cause);
    }
}

// 409 - Conflict
export class ConflictException extends ApplicationException {
    constructor(
        message: string = 'Conflict',
        cause?: unknown
    ) {
        super(message, 409, undefined, cause);
    }
}

// 422 - Unprocessable Entity
export class UnprocessableEntityException extends ApplicationException {
    constructor(
        message: string = 'Unprocessable Entity',
        cause?: unknown,
        errors?: string[]
    ) {
        super(message, 422, errors, cause);
    }
}

// 429 - Too Many Requests
export class TooManyRequestsException extends ApplicationException {
    constructor(
        message: string = 'Too Many Requests',
        cause?: unknown
    ) {
        super(message, 429, undefined, cause);
    }
}

// 500 - Internal Server Error
export class InternalServerErrorException extends ApplicationException {
    constructor(
        message: string = 'Internal Server Error',
        cause?: unknown
    ) {
        super(message, 500, undefined, cause);
    }
}

// 502 - Bad Gateway
export class BadGatewayException extends ApplicationException {
    constructor(
        message: string = 'Bad Gateway',
        cause?: unknown
    ) {
        super(message, 502, undefined, cause);
    }
}

// 503 - Service Unavailable
export class ServiceUnavailableException extends ApplicationException {
    constructor(
        message: string = 'Service Unavailable',
        cause?: unknown
    ) {
        super(message, 503, undefined, cause);
    }
}

// 504 - Gateway Timeout
export class GatewayTimeoutException extends ApplicationException {
    constructor(
        message: string = 'Gateway Timeout',
        cause?: unknown
    ) {
        super(message, 504, undefined, cause);
    }
}