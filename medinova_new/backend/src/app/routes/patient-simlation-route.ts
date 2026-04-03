import { Router } from 'express';
import * as patientSimulationController from '../controllers/patient-simulation-controller';

// #region SwaggerTag
/**
 * @swagger
 * tags:
 *   - name: Patient Simulation
 *     description: Operations related to patient simulation
 */
// #endregion
const router: Router = Router();

const simulationRoute = '/simulation';

/**
 * @swagger
 * /api/v1/simulation/chat:
 *   post:
 *     summary: Simulate patient chat response
 *     tags:
 *       - Patient Simulation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PatientSimulationRequest'
 *     responses:
 *       200:
 *         description: Chat response generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 result:
 *                   $ref: '#/components/schemas/PatientSimulationResponse'
 */
router.post(
	`${simulationRoute}/chat`,
	patientSimulationController.simulatePatientChat
);

/**
 * @swagger
 * /api/v1/simulation/first-message:
 *   post:
 *    summary: Generate the first message from the patient
 *    tags:
 *      - Patient Simulation
 *    requestBody:
 *      required: true
 *      content:
 *        application/json:
 *          schema:
 *            $ref: '#/components/schemas/FirstMessageRequest'
 *   responses:
 *     200:
 *       description: First message generated successfully
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               result:
 *                 $ref: '#/components/schemas/FirstMessageResponse'
 */
router.post(
	`${simulationRoute}/first-message`,
	patientSimulationController.generateFirstMessage
);

/**
 * @swagger
 * /api/v1/simulation/complete:
 *   post:
 *     summary: Complete the patient simulation session
 *     tags:
 *       - Patient Simulation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SessionCompletionRequest'
 *     responses:
 *       200:
 *         description: Session completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 result:
 *                   $ref: '#/components/schemas/SessionCompletionResponse'
 */
router.post(
	`${simulationRoute}/complete`,
	patientSimulationController.completeSession
);

/**
 * @swagger
 * /api/v1/simulation/save-data:
 *   post:
 *     summary: Save session data
 *     tags:
 *       - Patient Simulation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SessionDataRequest'
 *     responses:
 *       200:
 *         description: Session data saved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 result:
 *                   $ref: '#/components/schemas/SessionDataResponse'
 */
router.post(
	`${simulationRoute}/save-data`,
	patientSimulationController.saveSessionData
);

/**
 * @swagger
 * /api/v1/simulation/save-data:
 *   post:
 *     summary: Save session data
 *     tags:
 *       - Patient Simulation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SessionActionLogRequest'
 *     responses:
 *       200:
 *         description: Session data saved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 result:
 *                   $ref: '#/components/schemas/SessionActionLogResponse'
 */
router.post(
	`${simulationRoute}/log-action`,
	patientSimulationController.saveSessionActionLog
);

export default router;
