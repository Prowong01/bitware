export class CustomError {
    public statusCode: number;
    public message: string

    constructor(message: string) {
        this.statusCode = 500; // Default to Internal Server Error
        this.message = message || "An unexpected error occurred";
    }
}

export class BadRequestError extends CustomError {
    constructor(message: string = "Bad Request") {
        super(message);
        this.statusCode = 400; // Bad Request
    }
}

export class UnauthorizedError extends CustomError {
    constructor(message: string = "Unauthorized") {
        super(message);
        this.statusCode = 401; // Unauthorized
    }
}

export class ForbiddenError extends CustomError {
    constructor(message: string = "Forbidden") {
        super(message);
        this.statusCode = 403; // Forbidden
    }
}

export class NotFoundError extends CustomError {
    constructor(message: string = "Not Found") {
        super(message);
        this.statusCode = 404; // Not Found
    }
}

export class InternalServerError extends CustomError {
    constructor(message: string = "Internal Server Error") {
        super(message);
        this.statusCode = 500; // Internal Server Error
    }
}

export class NotImplementedError extends CustomError {
    constructor(message: string = "Not Implemented") {
        super(message);
        this.statusCode = 501; // Not Implemented
    }
}

export class TooManyRequestsError extends CustomError {
    constructor(message: string = "Too Many Requests") {
        super(message);
        this.statusCode = 429; // Too Many Requests
    }
}

export class PayloadTooLargeError extends CustomError {
    constructor(message: string = "Payload Too Large") {
        super(message);
        this.statusCode = 413; // Payload Too Large
    }
}

export class UnsupportedMediaTypeError extends CustomError {
    constructor(message: string = "Unsupported Media Type") {
        super(message);
        this.statusCode = 415; // Unsupported Media Type
    }
}


