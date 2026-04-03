import { logError } from '../../config/logger-config';
import { getLLMService } from '../lib/llm-service';
import { ServiceResponse } from '../models/base.model';
import {
	ActionLog,
	FirstMessageRequest,
	FirstMessageResponse,
	OrderInvestigationActionDetails,
	PatientSimulationRequest,
	PatientSimulationResponse,
	SessionActionLogRequest,
	SessionCompletionRequest,
	SessionCompletionResponse,
	SessionDataRequest,
	SessionDataResponse
} from '../models/patient-simulation-model';
import { InternalServerError, NotFoundError } from '../utils/error-util';
import * as databaseService from '../lib/database-service';
import * as sessionService from '../lib/session-service';
import { v4 as uuidv4 } from 'uuid';
import * as promptService from '../lib/prompt-service';
import { SessionCompletionStatus } from '../models/enum/patient-simulation-enum';

const loggerMeta = {
	service: 'PatientSimulationService'
};

const llmService = getLLMService();

export const simulatePatientChat = async (model: PatientSimulationRequest) => {
	const serviceResponse = new ServiceResponse<PatientSimulationResponse>();

	try {
		const session = await sessionService.validateSession(model.session_id);
		if (!session) {
			serviceResponse.addError(
				new NotFoundError('Session not found or already completed')
			);

			return serviceResponse;
		}

		// Generate patient response
		const patientResponse = await sessionService.generatePatientResponse(
			model.session_id,
			model.message
		);

		// Save the conversation turn (student message + patient response)
		await sessionService.saveConversationTurn(
			model.session_id,
			model.message,
			patientResponse
		);

		// Generate unique conversation ID
		const conversationId: string = `msg_${uuidv4().replace(/-/g, '').slice(0, 8)}`;

		const responseData: PatientSimulationResponse = {
			conversation_id: conversationId,
			patient_response: patientResponse,
			timestamp: new Date().toISOString()
		};

		serviceResponse.setData(responseData);

		return serviceResponse;
	} catch (error) {
		logError(`Patient simulation failed: ${String(error)}`, loggerMeta);
		serviceResponse.addError(
			new InternalServerError(
				`Failed to simulate patient chat: ${String(error)}`
			)
		);
		return serviceResponse;
	}
};

export const generateFirstMessage = async (model: FirstMessageRequest) => {
	const serviceResponse = new ServiceResponse<FirstMessageResponse>();

	try {
		const caseData = await databaseService.getCaseById(model.case_id);
		if (!caseData) {
			serviceResponse.addError(new NotFoundError('Case not found'));
			return serviceResponse;
		}

		// Extract patient data
		const patientData = caseData.patient_data || {};
		const patientName = patientData.name || 'Patient';
		const patientAge = patientData.age || 30;
		const chiefComplaint = patientData.chief_complaint || 'symptoms';

		// Generate dynamic first message
		const firstMessage = promptService.generatePatientFirstMessage(
			patientName,
			patientAge,
			chiefComplaint,
			model.case_id
		);

		// Get personality traits for reference
		const personalityTraits = promptService.generatePersonalityTraits(
			model.case_id
		);

		const responseData: FirstMessageResponse = {
			first_message: firstMessage,
			personality_traits: personalityTraits,
			timestamp: new Date().toISOString()
		};

		serviceResponse.setData(responseData);

		return serviceResponse;
	} catch (error) {
		logError(`First message generation failed: ${String(error)}`, loggerMeta);
		serviceResponse.addError(
			new InternalServerError(
				`Failed to generate first message: ${String(error)}`
			)
		);
		return serviceResponse;
	}
};

export const completeSession = async (model: SessionCompletionRequest) => {
	const serviceResponse = new ServiceResponse<SessionCompletionResponse>();

	try {
		const session = await sessionService.validateSession(model.session_id);
		if (!session) {
			serviceResponse.addError(
				new NotFoundError('Session not found or already completed')
			);

			return serviceResponse;
		}

		const finalData = {
			duration_minutes: model.duration_minutes,
			investigations: model.investigations,
			medications: model.medications,
			discountinued_medications: model.discontinued_medications
		};

		let result = false;

		if (model.status === SessionCompletionStatus.SUBMITTED) {
			result = await sessionService.completeSessionSubmitted(
				model.session_id,
				finalData
			);
		} else if (model.status === SessionCompletionStatus.ABANDONED) {
			result = await sessionService.completeSessionAbandoned(
				model.session_id,
				finalData
			);
		} else if (model.status === SessionCompletionStatus.TIMED_OUT) {
			result = await sessionService.completeSessionTimeout(
				model.session_id,
				finalData
			);
		}

		if (!result) {
			serviceResponse.addError(
				new InternalServerError('Failed to complete session')
			);
			return serviceResponse;
		}

		const responseData: SessionCompletionResponse = {
			session_id: model.session_id,
			completed_status: model.status,
			timestamp: new Date().toISOString()
		};

		serviceResponse.setData(responseData);
		return serviceResponse;
	} catch (error) {
		logError(`Session completion failed: ${String(error)}`, loggerMeta);
		serviceResponse.addError(
			new InternalServerError(`Failed to complete session: ${String(error)}`)
		);
		return serviceResponse;
	}
};

export const saveSessionData = async (model: SessionDataRequest) => {
	const serviceResponse = new ServiceResponse<SessionDataResponse>();
	try {
		const session = await sessionService.validateSession(model.session_id);
		if (!session) {
			serviceResponse.addError(
				new NotFoundError('Session not found or already completed')
			);

			return serviceResponse;
		}

		// Save documentation data if provided
		if (model.documentations) {
			await sessionService.saveDocumentationData(
				model.session_id,
				model.documentations
			);
		}

		// Save examination data if provided
		if (model.examinations) {
			await sessionService.saveExaminationData(
				model.session_id,
				model.examinations
			);
		}

		// Save investigation data if provided
		if (model.investigations) {
			await sessionService.saveInvestigationData(
				model.session_id,
				model.investigations
			);
		}

		// Save medication data if provided
		if (model.medications) {
			await sessionService.saveMedicationData(
				model.session_id,
				model.medications
			);
		}

		const responseData: SessionDataResponse = {
			session_id: model.session_id,
			timestamp: new Date().toISOString()
		};

		serviceResponse.setData(responseData);
		return serviceResponse;
	} catch (error) {
		logError(`Session data saving failed: ${String(error)}`, loggerMeta);
		serviceResponse.addError(
			new InternalServerError(`Failed to save session data: ${String(error)}`)
		);
		return serviceResponse;
	}
};

export const saveSessionActionLog = async (model: SessionActionLogRequest) => {
	const serviceResponse = new ServiceResponse<boolean>();
	try {
		const session = await sessionService.validateSession(model.session_id);
		if (!session) {
			throw new NotFoundError('Session not found or already completed');
		}

		const result = await sessionService.saveSessionActionLog(
			model.session_id,
			model.action_log
		);

		serviceResponse.setData(result);
		return serviceResponse;
	} catch (error) {
		logError(`Session action log saving failed: ${String(error)}`, loggerMeta);
		serviceResponse.addError(
			new InternalServerError(
				`Failed to save session action log: ${String(error)}`
			)
		);
		return serviceResponse;
	}
};
