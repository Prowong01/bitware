import { Router } from 'express';
import * as caseGenerationController from '../controllers/case-generation-controller';

// #region SwaggerTag
/**
 * @swagger
 * tags:
 *   - name: Case Generation
 *     description: Operations related to case generation
 */
// #endregion
const router: Router = Router();

const casesRoute = '/cases';

/**
 * @swagger
 * /api/v1/cases/generate:
 *   post:
 *     summary: Generate a new case
 *     tags:
 *       - Case Generation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CaseGenerationRequest'
 *     responses:
 *       200:
 *         description: Case generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 result:
 *                   $ref: '#/components/schemas/CaseGenerationResponse'
 */
router.post(`${casesRoute}/generate`, caseGenerationController.generateCase);

export default router;
