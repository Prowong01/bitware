import winston from 'winston';

const logger = winston.createLogger({
	level: 'info',
	format: winston.format.combine(
		winston.format.timestamp(),
		winston.format.errors({ stack: true }),
		winston.format.splat(),
		winston.format.json()
	),
	transports: [
		new winston.transports.Console(),
		new winston.transports.File({ filename: 'error.log', level: 'error' }),
		new winston.transports.File({ filename: 'combined.log' })
	]
});

export const logInfo = (info: any, meta: any) => {
	if (process.env.ENVIRONMENT === 'development') {
		console.info(info);
	} else {
		logger.info(info, meta);
	}
};

export const logError = (error: any, meta: any) => {
	if (process.env.ENVIRONMENT === 'development') {
		console.error(error);
	} else {
		logger.error(error, meta);
	}
};

export default logger;
