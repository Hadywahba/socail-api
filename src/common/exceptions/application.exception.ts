export class ApplicationException extends Error {
    constructor(
         override message: string = 'Something went wrong',
        public status: number = 500,
        public errors?: string[],
        override cause?: unknown
    ) {
        super();
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

