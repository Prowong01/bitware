import dotenv from 'dotenv';
import express from 'express';
import caseRoutes from './app/routes/case-generation-route';
import simulationRoutes from './app/routes/patient-simlation-route';
import scoringRoutes from './app/routes/scoring-route';
import { configureResponseHandler } from './middleware/response-middleware';
import { configureCommonMiddleware } from './middleware/common-middleware';
import { swaggerSpecs } from './config/swagger-config';
import swaggerUi from 'swagger-ui-express';

dotenv.config();
const app = express();

// Configure common middlewares
configureCommonMiddleware(app);

// Configure route
app.use(process.env.API_ROUTE!, caseRoutes);
app.use(process.env.API_ROUTE!, simulationRoutes);
app.use(process.env.API_ROUTE!, scoringRoutes);

// Configure swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

// Test
app.get('/health', (req, res) => {
	res.status(200).json({ status: 'OK' });
});

// Configure Response Handler
configureResponseHandler(app);

// Export the app
export default app;
