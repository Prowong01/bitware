// #region request models

import { InvestigationData, MedicationData } from './patient-simulation-model';

/**
 * @swagger
 * components:
 *   schemas:
 *     ScoringRequest:
 *       type: object
 *       properties:
 *         session_id:
 *           type: string
 *       required:
 *         - session_id
 */
export interface ScoringRequest {
	session_id: string;
}
// #endregion

// #region response models
/**
 * @swagger
 * components:
 *   schemas:
 *     ScoringResponse:
 *       type: object
 *       properties:
 *         feedback:
 *           $ref: '#/components/schemas/Feedback'
 *       required:
 *         - feedback
 */
export interface ScoringResponse {
	feedback: Feedback;
}
// #endregion

// #region other models
/**
 * @swagger
 * components:
 *   schemas:
 *     FeedbackScore:
 *       type: object
 *       properties:
 *         comment:
 *           type: string
 *         score:
 *           type: number
 *       required:
 *         - comment
 *         - score
 */
export interface FeedbackScore {
	comment: string;
	score?: number;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     FeedbackSummary:
 *       type: object
 *       properties:
 *         case_summary:
 *           type: string
 *         learning_point:
 *           type: string
 *       required:
 *         - case_summary
 *         - learning_point
 */
export interface FeedbackSummary {
	case_summary: string;
	learning_point: string;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     CommunicationFeedback:
 *       type: object
 *       properties:
 *         clarity:
 *           $ref: '#/components/schemas/FeedbackScore'
 *         empathy:
 *           $ref: '#/components/schemas/FeedbackScore'
 *         jargon:
 *           $ref: '#/components/schemas/FeedbackScore'
 */
export interface CommunicationFeedback {
	clarity: FeedbackScore;
	empathy: FeedbackScore;
	jargon: FeedbackScore;
}

/**
 * @swagger
 * components:
 *   schemas:
 *     Feedback:
 *       type: object
 *       properties:
 *         communication_skills:
 *           $ref: '#/components/schemas/CommunicationFeedback'
 *         clinical_skills:
 *           $ref: '#/components/schemas/FeedbackScore'
 *         investigations:
 *           $ref: '#/components/schemas/FeedbackScore'
 *         documentation:
 *           $ref: '#/components/schemas/FeedbackScore'
 */
export interface Feedback {
	communication_skills: CommunicationFeedback;
	clinical_skills: FeedbackScore;
	investigations: FeedbackScore;
	documentation: FeedbackScore;
	overall: FeedbackScore;
	summary: FeedbackSummary;
}

export interface Actions {
	prescriptions: MedicationData[];
	investigations: InvestigationData[];
	discontinued_medications: string[];
	last_updated: string;
}
// #endregion
