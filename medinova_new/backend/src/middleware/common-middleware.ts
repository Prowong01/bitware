import { Application } from 'express';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import dotenv from 'dotenv';
import morgan from 'morgan';
import logger from '../config/logger-config';

dotenv.config();

export const configureCommonMiddleware = (app: Application) => {
	// for parsing application/json
	app.use(bodyParser.json());

	// for parsing application/x-www-form-urlencoded and multipart/form-data
	app.use(bodyParser.urlencoded({ extended: true }));

	// for parsing cookies / easier cookies access
	app.use(cookieParser());

	// for setting various HTTP headers to secure the app
	app.use(
		helmet({
			contentSecurityPolicy: false, // Not needed for APIs
			crossOriginResourcePolicy: { policy: 'cross-origin' }, // Allow external API requests
			frameguard: { action: 'deny' }, // Prevent clickjacking
			referrerPolicy: { policy: 'no-referrer' } // Hide referrer information
			// hsts: { maxAge: 31536000, includeSubDomains: true, preload: true }, // Enforce HTTPS
		})
	);

	// for setting CORS
	const allowedOrigins = process.env.CORS_ORIGIN!.split(',');

	app.use(
		cors({
			origin: (origin: any, callback: any) => {
				if (!origin || allowedOrigins.includes(origin)) {
					callback(null, true);
				} else {
					callback(null, false);
				}
			},
			credentials: true, // Allow cookies or Authorization headers
			allowedHeaders: [
				'Content-Type',
				// 'Authorization',
				'X-Api-Key' // If using API Key
				// "X-Amz-Security-Token",  //AWS Related
				// "X-Amz-User-Agent",  //AWS Related
				// "X-Amz-Date",    //AWS Related
			], // Allowed headers
			methods: 'GET,HEAD,PUT,PATCH,POST,DELETE' // or 'ANY' if you want to allow all methods
		})
	);

	// for handling rate limiting
	const limiter = rateLimit({
		windowMs: 15 * 60 * 1000, // 15 minutes
		limit: 100, // limit each IP to 100 requests per windowMs
		standardHeaders: 'draft-8', // RFC 7234
		legacyHeaders: false // RFC 2616
	});

	app.use(limiter);

	// Logging HTTP Request
	app.use(
		morgan('combined', {
			stream: { write: (message: any) => logger.info(message.trim()) }
		})
	);
};
