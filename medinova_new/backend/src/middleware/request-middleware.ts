import dotenv from 'dotenv';
import { Application, Request, Response, NextFunction } from 'express';

dotenv.config();

export const configureResponseHandler = (app: Application) => {
	app.use((req: Request, res: Response, next: NextFunction) => {
		const apiKey = req.headers['x-api-key'];
		if (!apiKey || apiKey !== process.env.API_KEY) {
			res.status(401).json({ message: 'Invalid or missing API key.' });
			return;
		}
		next();
	});
};
