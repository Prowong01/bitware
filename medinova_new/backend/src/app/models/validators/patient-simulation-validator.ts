import * as Joi from 'joi';
import {
	ChatMessage,
	FirstMessageRequest,
	FirstMessageResponse,
	InvestigationData,
	PatientSimulationRequest,
	PatientSimulationResponse,
	SessionCompletionRequest,
	SessionCompletionResponse,
	SessionDataRequest,
	SessionDataResponse
} from '../patient-simulation-model';
import {
	InvestigationStatus,
	Sender,
	SessionCompletionStatus
} from '../enum/patient-simulation-enum';

export const ChatMessageValidator: Joi.ObjectSchema<ChatMessage> = Joi.object({
	id: Joi.string()
		.empty(/^\s*$/)
		.guid({ version: 'uuidv4' })
		.required()
		.messages({
			'string.guid': 'Message ID must be a valid UUIDv4',
			'string.empty': 'Message ID is required'
		}),
	sender: Joi.string()
		.empty(/^\s*$/)
		.valid(Sender.STUDENT, Sender.PATIENT)
		.required()
		.messages({
			'any.only': 'Sender must be either Student or Patient',
			'string.empty': 'Sender is required'
		}),
	message: Joi.string().empty(/^\s*$/).required().min(1).max(1000).messages({
		'string.empty': 'Message cannot be empty',
		'string.min': 'Message should have at least 1 character',
		'string.max': 'Message should have at most 1000 characters'
	}),
	timestamp: Joi.string().empty(/^\s*$/).isoDate().required().messages({
		'string.isoDate': 'Timestamp must be a valid ISO 8601 date',
		'string.empty': 'Timestamp is required'
	})
});

export const PatientSimulationRequestValidator: Joi.ObjectSchema<PatientSimulationRequest> =
	Joi.object({
		session_id: Joi.string()
			.empty(/^\s*$/)
			.guid({ version: 'uuidv4' })
			.required()
			.messages({
				'string.guid': 'Session ID must be a valid UUIDv4',
				'string.empty': 'Session ID is required'
			}),
		message: Joi.string().empty(/^\s*$/).required().min(1).max(1000).messages({
			'string.empty': 'Message cannot be empty',
			'string.min': 'Message should have at least 1 character',
			'string.max': 'Message should have at most 1000 characters'
		})
	});

export const PatientSimulationResponseValidator: Joi.ObjectSchema<PatientSimulationResponse> =
	Joi.object({
		timestamp: Joi.string().empty(/^\s*$/).isoDate().required().messages({
			'string.isoDate': 'Timestamp must be a valid ISO 8601 date',
			'string.empty': 'Timestamp is required'
		})
	});

export const FirstMessageRequestValidator: Joi.ObjectSchema<FirstMessageRequest> =
	Joi.object({
		case_id: Joi.string()
			.empty(/^\s*$/)
			.guid({ version: 'uuidv4' })
			.required()
			.messages({
				'string.guid': 'Case ID must be a valid UUIDv4',
				'string.empty': 'Case ID is required'
			})
	});

export const FirstMessageResponseValidator: Joi.ObjectSchema<FirstMessageResponse> =
	Joi.object({
		timestamp: Joi.string().empty(/^\s*$/).isoDate().required().messages({
			'string.isoDate': 'Timestamp must be a valid ISO 8601 date',
			'string.empty': 'Timestamp is required'
		})
	});

export const InvestigationDataValidator: Joi.ObjectSchema<InvestigationData> =
	Joi.object({
		investigation_id: Joi.string()
			.empty(/^\s*$/)
			.guid({ version: 'uuidv4' })
			.required()
			.messages({
				'string.guid': 'Investigation ID must be a valid UUIDv4',
				'string.empty': 'Investigation ID is required'
			}),
		status: Joi.string()
			.empty(/^\s*$/)
			.valid(InvestigationStatus.PENDING, InvestigationStatus.COMPLETED)
			.required()
			.messages({
				'any.only': 'Status must be either Pending or Completed',
				'string.empty': 'Status is required'
			}),
		duration_minutes: Joi.number().integer().min(0).required().messages({
			'number.base': 'Duration must be a number',
			'number.integer': 'Duration must be an integer',
			'number.min': 'Duration cannot be negative',
			'any.required': 'Duration is required'
		})
	});

export const SessionCompletionRequestValidator: Joi.ObjectSchema<SessionCompletionRequest> =
	Joi.object({
		session_id: Joi.string()
			.empty(/^\s*$/)
			.guid({ version: 'uuidv4' })
			.required()
			.messages({
				'string.guid': 'Session ID must be a valid UUIDv4',
				'string.empty': 'Session ID is required'
			}),
		status: Joi.string()
			.empty(/^\s*$/)
			.valid(
				SessionCompletionStatus.SUBMITTED,
				SessionCompletionStatus.ABANDONED,
				SessionCompletionStatus.TIMED_OUT
			)
			.required()
			.messages({
				'any.only': 'Status must be one of Submitted, Abandoned, or Timed_Out',
				'string.empty': 'Status is required'
			}),
		duration_minutes: Joi.number().integer().min(0).required().messages({
			'number.base': 'Duration must be a number',
			'number.integer': 'Duration must be an integer',
			'number.min': 'Duration cannot be negative',
			'any.required': 'Duration is required'
		})
	});

export const SessionCompletionResponseValidator: Joi.ObjectSchema<SessionCompletionResponse> =
	Joi.object({
		session_id: Joi.string()
			.empty(/^\s*$/)
			.guid({ version: 'uuidv4' })
			.required()
			.messages({
				'string.guid': 'Session ID must be a valid UUIDv4',
				'string.empty': 'Session ID is required'
			}),
		completion_status: Joi.string()
			.empty(/^\s*$/)
			.valid(
				SessionCompletionStatus.SUBMITTED,
				SessionCompletionStatus.ABANDONED,
				SessionCompletionStatus.TIMED_OUT
			)
			.required()
			.messages({
				'any.only':
					'Completion status must be one of Submitted, Abandoned, or Timed_Out',
				'string.empty': 'Completion status is required'
			}),
		timestamp: Joi.string().empty(/^\s*$/).isoDate().required().messages({
			'string.isoDate': 'Timestamp must be a valid ISO 8601 date',
			'string.empty': 'Timestamp is required'
		})
	});

export const SessionDataRequestValidator: Joi.ObjectSchema<SessionDataRequest> =
	Joi.object({
		session_id: Joi.string()
			.empty(/^\s*$/)
			.guid({ version: 'uuidv4' })
			.required()
			.messages({
				'string.guid': 'Session ID must be a valid UUIDv4',
				'string.empty': 'Session ID is required'
			})
	});

export const SessionDataResponseValidator: Joi.ObjectSchema<SessionDataResponse> =
	Joi.object({
		session_id: Joi.string()
			.empty(/^\s*$/)
			.guid({ version: 'uuidv4' })
			.required()
			.messages({
				'string.guid': 'Session ID must be a valid UUIDv4',
				'string.empty': 'Session ID is required'
			}),
		timestamp: Joi.string().empty(/^\s*$/).isoDate().required().messages({
			'string.isoDate': 'Timestamp must be a valid ISO 8601 date',
			'string.empty': 'Timestamp is required'
		})
	});
