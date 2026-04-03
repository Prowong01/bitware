import { Examination } from '../models/case-generation-model';
import {
	Sender,
	SessionCompletionStatus
} from '../models/enum/patient-simulation-enum';
import {
	ActionLog,
	Documentation,
	InvestigationData,
	MedicationData,
	OrderInvestigationActionDetails,
	PrescribeMedicationActionDetails,
	RemoveMedicationActionDetails
} from '../models/patient-simulation-model';
import * as databaseService from './database-service';
import { getLLMService } from './llm-service';

const llmService = getLLMService();

export const validateSession = async (sessionId: string) => {
	try {
		const session = await databaseService.getSessionById(sessionId);
		if (!session) {
			return null;
		}

		// Check if session is not yet completed
		if (session.completed_at) {
			return null;
		}

		return session;
	} catch (error) {
		throw new Error(`Session validation failed: ${String(error)}`);
	}
};

export const getCaseForSession = async (sessionId: string) => {
	try {
		const session = await databaseService.getSessionById(sessionId);
		if (!session) {
			return null;
		}

		const caseId = session.case_id;
		if (!caseId) {
			return null;
		}

		return await databaseService.getCaseById(caseId);
	} catch (error) {
		throw new Error(`Failed to get case for session: ${String(error)}`);
	}
};

export const getConversationHistory = async (sessionId: string) => {
	try {
		const session = await databaseService.getSessionById(sessionId);
		if (!session) {
			return [];
		}

		const conversationLog = session.conversation_log || [];
		return conversationLog;
	} catch (error) {
		throw new Error(`Failed to get conversation history: ${String(error)}`);
	}
};

export const addMessageToConversation = async (
	sessionId: string,
	message: Record<string, any>
) => {
	try {
		const conversationHistory = await getConversationHistory(sessionId);
		conversationHistory.push(message);

		return await databaseService.updateSessionConversation(
			sessionId,
			conversationHistory
		);
	} catch (error) {
		throw new Error(`Failed to add message to conversation: ${String(error)}`);
	}
};

export const generatePatientResponse = async (
	sessionId: string,
	studentMessage: string
) => {
	try {
		const caseData = await getCaseForSession(sessionId);
		if (!caseData) {
			throw new Error('No case data found for session.');
		}

		const conversationHistory = await getConversationHistory(sessionId);

		// Generate patient response using LLM service
		const patientResponse = await llmService.simulatePatient(
			caseData,
			conversationHistory,
			studentMessage
		);

		return patientResponse;
	} catch (error) {
		throw new Error(`Failed to generate patient response: ${String(error)}`);
	}
};

export const saveConversationTurn = async (
	sessionId: string,
	studentMessage: string,
	patientResponse: string
) => {
	try {
		const currentTime = new Date().toISOString();

		// Create student message
		const studentMsg = {
			id: `msg_student_${Date.now()}`,
			sender: Sender.STUDENT,
			message: studentMessage,
			timestamp: currentTime
		};

		const patientMsg = {
			id: `msg_patient_${Date.now() + 1}`,
			sender: Sender.PATIENT,
			message: patientResponse,
			timestamp: currentTime
		};

		await addMessageToConversation(sessionId, studentMsg);
		await addMessageToConversation(sessionId, patientMsg);

		return true;
	} catch (error) {
		throw new Error(`Failed to save conversation turn: ${String(error)}`);
	}
};

export const completeSessionSubmitted = async (
	sessionId: string,
	finalData: Record<string, any>
) => {
	try {
		const completionData = {
			status: SessionCompletionStatus.SUBMITTED,
			duration_minutes: finalData.duration_minutes
		};

		return await databaseService.completeSession(sessionId, completionData);
	} catch (error) {
		throw new Error(`Failed to complete session: ${String(error)}`);
	}
};

export const completeSessionAbandoned = async (
	sessionId: string,
	finalData: Record<string, any>
) => {
	try {
		const completionData = {
			status: SessionCompletionStatus.ABANDONED,
			duration_minutes: finalData.duration_minutes
		};

		return await databaseService.completeSession(sessionId, completionData);
	} catch (error) {
		throw new Error(`Failed to abandon session: ${String(error)}`);
	}
};

export const completeSessionTimeout = async (
	sessionId: string,
	finalData: Record<string, any>
) => {
	try {
		const completionData = {
			status: SessionCompletionStatus.TIMED_OUT,
			duration_minutes: finalData.duration_minutes
		};

		return await databaseService.completeSession(sessionId, completionData);
	} catch (error) {
		throw new Error(`Failed to timeout session: ${String(error)}`);
	}
};

export const saveDocumentationData = async (
	sessionId: string,
	documentations: Documentation[]
) => {
	try {
		const currentActions: Record<string, any> =
			await databaseService.getSessionActions(sessionId);

		const updatedActions = {
			...currentActions,
			documentations: documentations,
			last_updated: new Date().toISOString()
		};

		return await databaseService.updateSessionActions(
			sessionId,
			updatedActions
		);
	} catch (error) {
		throw new Error(`Failed to save documentation data: ${String(error)}`);
	}
};

export const saveExaminationData = async (
	sessionId: string,
	examinations: Examination[]
) => {
	try {
		const currentActions: Record<string, any> =
			await databaseService.getSessionActions(sessionId);
		const updatedActions = {
			...currentActions,
			examinations: examinations,
			last_updated: new Date().toISOString()
		};
		return await databaseService.updateSessionActions(
			sessionId,
			updatedActions
		);
	} catch (error) {
		throw new Error(`Failed to save examination data: ${String(error)}`);
	}
};

export const saveInvestigationData = async (
	sessionId: string,
	investigations: InvestigationData[]
) => {
	try {
		const currentActions: Record<string, any> =
			await databaseService.getSessionActions(sessionId);

		const updatedActions = {
			...currentActions,
			investigations: investigations,
			last_updated: new Date().toISOString()
		};

		return await databaseService.updateSessionActions(
			sessionId,
			updatedActions
		);
	} catch (error) {
		throw new Error(`Failed to save investigation data: ${String(error)}`);
	}
};

export const saveMedicationData = async (
	sessionId: string,
	medications: MedicationData[]
) => {
	try {
		const currentActions: Record<string, any> =
			await databaseService.getSessionActions(sessionId);

		const updatedActions = {
			...currentActions,
			medications: medications,
			last_updated: new Date().toISOString()
		};

		return await databaseService.updateSessionActions(
			sessionId,
			updatedActions
		);
	} catch (error) {
		throw new Error(`Failed to save medication data: ${String(error)}`);
	}
};

export const saveSessionActionLog = async (
	sessionId: string,
	model: ActionLog
) => {
	try {
		const existingLogs: ActionLog[] =
			await databaseService.getSessionActionLog(sessionId);

		existingLogs.push(model);

		return await databaseService.updateSessionActionLog(
			sessionId,
			existingLogs
		);
	} catch (error) {
		throw new Error(`Failed to save session action log: ${String(error)}`);
	}
};
