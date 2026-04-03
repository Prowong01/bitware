import dotenv from 'dotenv';
import swaggerJsdoc from 'swagger-jsdoc';

dotenv.config();

const baseUrl: string = '/';

const options = {
	definition: {
		openapi: '3.0.0',
		info: {
			title: 'Swagger UI',
			version: '1.0.0',
			description: ''
		},
		servers: [
			{
				url: baseUrl
			}
		],
		components: {
			securitySchemes: {
				ApiKeyAuth: {
					type: 'apiKey',
					in: 'header', // or 'query' or 'cookie'
					name: 'X-API-KEY' // or 'api_key'
				}
			}
		},
		security: [
			// Add the security definition here
			{ ApiKeyAuth: [] }
		]
	},
	apis: [
		'./src/app/routes/*.ts',
		'./src/app/routes/public/*.ts',
		'./src/app/models/*.ts',
		'./src/app/models/enum/*.ts'
	] // files containing annotations as above
};

export const swaggerSpecs = swaggerJsdoc(options);
