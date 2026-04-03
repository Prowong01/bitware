import logger from '../../config/logger-config';
import { HttpStatusCode } from '../models/enum/general';
import dotenv from 'dotenv';

dotenv.config();

export class CustomError extends Error {
	statusCode: number;
	constructor(message: string, statusCode: number) {
		super(message);
		this.statusCode = statusCode;
	}
}

export class BadRequestError extends Error {
	statusCode: number;
	constructor(message: string = 'Bad Request') {
		super(message);
		this.statusCode = HttpStatusCode.BAD_REQUEST;
	}
}

export class UnauthorizedError extends Error {
	statusCode: number;
	constructor(message: string = 'Unauthorized') {
		super(message);
		this.statusCode = HttpStatusCode.UNAUTHORIZED;
	}
}

export class ForbiddenError extends Error {
	statusCode: number;
	constructor(message: string = 'Forbidden') {
		super(message);
		this.statusCode = HttpStatusCode.FORBIDDEN;
	}
}

export class NotFoundError extends Error {
	statusCode: number;
	constructor(message: string = 'Not Found') {
		super(message);
		this.statusCode = HttpStatusCode.NOT_FOUND;
	}
}

export class InternalServerError extends Error {
	statusCode: number;
	constructor(message: string = 'Internal Server Error') {
		super(message);
		this.statusCode = HttpStatusCode.INTERNAL_SERVER_ERROR;
	}
}
