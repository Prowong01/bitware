import { Router } from 'express';
import * as scoringController from '../controllers/scoring-controller';

// #region SwaggerTag
/**
 * @swagger
 * tags:
 *   - name: Scoring
 *     description: Operations related to scoring
 */
// #endregion
const router: Router = Router();

const scoringRoute = '/scoring';

/**
 * @swagger
 * /api/v1/scoring/score-session:
 *   post:
 *     summary: Score a session
 *     tags:
 *       - Scoring
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ScoringRequest'
 *     responses:
 *       200:
 *         description: Session scored successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 result:
 *                   $ref: '#/components/schemas/ScoringResponse'
 */
router.post(`${scoringRoute}/score-session`, scoringController.scoreSession);

export default router;
