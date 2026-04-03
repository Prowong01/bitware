import { Application, Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import { ServiceResponse } from '../app/models/base.model';
import { HttpStatusCode, Result } from '../app/models/enum/general';
import {
	BadRequestError,
	CustomError,
	ForbiddenError,
	InternalServerError,
	NotFoundError,
	UnauthorizedError
} from '../app/utils/error-util';

dotenv.config();

export const configureResponseHandler = (app: Application) => {
	app.use(
		(
			serviceResponse: ServiceResponse<any>,
			req: Request,
			res: Response,
			next: NextFunction
		) => {
			const response = serviceResponse.build();

			response.cookies.forEach((cookie) => {
				res.cookie(cookie.name, cookie.data, {
					httpOnly: cookie.httpOnly,
					secure: cookie.secure,
					sameSite: 'none',
					maxAge: cookie.maxAge
				});
			});

			if (response.result === Result.SUCCEEDED) {
				res.status(HttpStatusCode.OK).json({ result: response.data });
			} else if (isErrorInstance(response.error)) {
				res
					.status(response.error.statusCode)
					.json({ message: response.error?.message });
			} else {
				res
					.status(HttpStatusCode.INTERNAL_SERVER_ERROR)
					.json({ message: 'Internal Server Error' });
			}
		}
	);
};

const isErrorInstance = (error: any) => {
	return (
		error instanceof CustomError ||
		error instanceof BadRequestError ||
		error instanceof UnauthorizedError ||
		error instanceof ForbiddenError ||
		error instanceof NotFoundError ||
		error instanceof InternalServerError
	);
};
