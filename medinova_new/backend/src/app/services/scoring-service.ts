import { getLLMService } from '../lib/llm-service';
import { ServiceResponse } from '../models/base.model';
import {
	Feedback,
	ScoringRequest,
	ScoringResponse
} from '../models/scoring-model';
import * as databaseService from '../lib/database-service';
import * as sessionService from '../lib/session-service';
import { InternalServerError } from '../utils/error-util';
import { logError } from '../../config/logger-config';
import { CaseVisibility } from '../models/enum/scoring-enum';

const loggerMeta = {
	service: 'ScoringService'
};

const llmService = getLLMService();

export const scoreSession = async (model: ScoringRequest) => {
	const serviceResponse = new ServiceResponse<ScoringResponse>();

	try {
		const session = await databaseService.getSessionById(model.session_id);
		const caseData = await sessionService.getCaseForSession(model.session_id);

		// Generate scoring and feedback using LLM service
		const scoringResult = await llmService.scoreSession(
			caseData,
			session?.conversation_log,
			session?.duration,
			session?.actions,
			session?.action_log
		);

		// Check if LLM returned an error
		if ('error' in scoringResult) {
			serviceResponse.addError(
				new InternalServerError(
					`Scoring failed: ${scoringResult.error || 'Unknown error'}`
				)
			);
			return serviceResponse;
		}

		// Create detailed feedback object
		const feedback: Feedback = scoringResult.feedback as Feedback;

		// Determine if review should be skipped
		// Check 1: Public cases always skip review
		let disableReview = caseData.visibility === CaseVisibility.PUBLIC;

		// Check 2: If not already disabled, check assignment's is_review_skipped flag
		if (!disableReview && session?.class_id) {
			const assignment = await databaseService.getAssignmentByCaseAndClass(
				session.case_id,
				session.class_id
			);
			if (assignment?.is_review_skipped) {
				disableReview = true;
			}
		}

		await databaseService.updateSessionResult(
			model.session_id,
			feedback.overall.score || 0,
			scoringResult.feedback,
			disableReview
		);

		serviceResponse.setData({
			feedback: feedback
		});

		return serviceResponse;
	} catch (error) {
		logError(`Scoring failed: ${String(error)}`, loggerMeta);
		serviceResponse.addError(
			new InternalServerError(`Scoring failed: ${String(error)}`)
		);
		return serviceResponse;
	}
};
