import * as Joi from 'joi';
import {
	CommunicationFeedback,
	Feedback,
	FeedbackScore,
	FeedbackSummary,
	ScoringRequest,
	ScoringResponse
} from '../scoring-model';

export const ScoringRequestValidator: Joi.ObjectSchema<ScoringRequest> =
	Joi.object({
		session_id: Joi.string()
			.empty(/^\s*$/)
			.guid({ version: 'uuidv4' })
			.required()
			.messages({
				'any.required': 'Session ID is required',
				'string.guid': 'Session ID must be a valid UUIDv4',
				'string.empty': 'Session ID is required'
			})
	});

export const FeedbackScoreValidator: Joi.ObjectSchema<FeedbackScore> =
	Joi.object({
		comment: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Comment is required',
			'string.empty': 'Comment cannot be empty'
		}),
		score: Joi.number().min(1).max(10).messages({
			'number.min': 'Score must be at least 1',
			'number.max': 'Score must be at most 10'
		})
	});

export const FeedbackSummaryValidator: Joi.ObjectSchema<FeedbackSummary> =
	Joi.object({
		case_summary: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Case summary is required',
			'string.empty': 'Case summary cannot be empty'
		}),
		learning_point: Joi.string().empty(/^\s*$/).required().messages({
			'any.required': 'Learning point is required',
			'string.empty': 'Learning point cannot be empty'
		})
	});

export const CommunicationFeedbackValidator: Joi.ObjectSchema<CommunicationFeedback> =
	Joi.object({
		clarity: FeedbackScoreValidator.required().messages({
			'any.required': 'Clarity feedback is required'
		}),
		empathy: FeedbackScoreValidator.required().messages({
			'any.required': 'Empathy feedback is required'
		}),
		jargon: FeedbackScoreValidator.required().messages({
			'any.required': 'Jargon feedback is required'
		})
	});

export const FeedbackValidator: Joi.ObjectSchema<Feedback> = Joi.object({
	communication_skills: CommunicationFeedbackValidator.required().messages({
		'any.required': 'Communication skills feedback is required'
	}),
	clinical_skills: FeedbackScoreValidator.required().messages({
		'any.required': 'Clinical skills feedback is required'
	}),
	investigations: FeedbackScoreValidator.required().messages({
		'any.required': 'Investigations feedback is required'
	}),
	documentation: FeedbackScoreValidator.required().messages({
		'any.required': 'Documentation feedback is required'
	}),
	overall: FeedbackScoreValidator.required().messages({
		'any.required': 'Overall feedback is required'
	}),
	summary: FeedbackSummaryValidator.required().messages({
		'any.required': 'Feedback summary is required'
	})
});

export const ScoringResponseValidator: Joi.ObjectSchema<ScoringResponse> =
	Joi.object({
		feedback: FeedbackValidator.required().messages({
			'any.required': 'Feedback is required'
		})
	});
