import dotenv from 'dotenv';
import { getSupabaseClient } from '../../config/database-config';
import { ActionLog } from '../models/patient-simulation-model';
import { InvestigationModel } from '../models/case-generation-model';

dotenv.config();

const client = getSupabaseClient();

export const getCaseById = async (caseId: string) => {
	const query = client
		.from('cases')
		.select('*')
		.eq('id', caseId)
		.eq('is_deleted', false)
		.single();

	const { data, error } = await query;

	if (error) {
		throw new Error(`Error fetching case: ${error.message}`);
	}

	return data;
};

export const getSessionById = async (sessionId: string) => {
	const query = client
		.from('sessions')
		.select('*')
		.eq('id', sessionId)
		.eq('is_deleted', false)
		.single();
	const { data, error } = await query;

	if (error) {
		throw new Error(`Error fetching session: ${error.message}`);
	}

	return data;
};

export const updateSessionConversation = async (
	sessionId: string,
	conversation_log: Array<Record<string, any>>
) => {
	const { data, error } = await client
		.from('sessions')
		.update({ conversation_log })
		.eq('id', sessionId)
		.eq('is_deleted', false);

	if (error) {
		throw new Error(`Error updating session conversation: ${error.message}`);
	}

	return data;
};

export const createSession = async (caseId: string, studentId: string) => {
	const { data, error } = await client
		.from('sessions')
		.insert([
			{
				case_id: caseId,
				student_id: studentId,
				conversation_log: [],
				created_at: new Date().toISOString()
			}
		])
		.select('id')
		.single();

	if (error) {
		throw new Error(`Error creating session: ${error.message}`);
	}

	return data.id;
};

export const completeSession = async (
	sessionId: string,
	completion_data: Record<string, any>
) => {
	const updateData: Record<string, any> = {
		completion_status: completion_data.status,
		completed_at: new Date().toISOString(),
		duration: completion_data.duration_minutes
	};

	const { data, error } = await client
		.from('sessions')
		.update(updateData)
		.eq('id', sessionId)
		.eq('is_deleted', false);

	if (error) {
		console.error(error);
		throw new Error(`Error completing session: ${error.message}`);
	}

	return true;
};

export const updateSessionActions = async (
	sessionId: string,
	actionsData: Record<string, any>
) => {
	const { data, error } = await client
		.from('sessions')
		.update({ actions: actionsData })
		.eq('id', sessionId)
		.eq('is_deleted', false);

	if (error) {
		throw new Error(`Error updating session actions: ${error.message}`);
	}

	return true;
};

export const updateSessionActionLog = async (
	sessionId: string,
	actionLog: ActionLog[]
) => {
	const { data, error } = await client
		.from('sessions')
		.update({ action_log: actionLog })
		.eq('id', sessionId)
		.eq('is_deleted', false);

	if (error) {
		throw new Error(`Error updating session action log: ${error.message}`);
	}

	return true;
};

export const getSessionActions = async (sessionId: string) => {
	const session = await getSessionById(sessionId);
	if (!session) {
		return {};
	}

	return session.actions || {};
};

export const getSessionActionLog = async (sessionId: string) => {
	const session = await getSessionById(sessionId);
	if (!session) {
		return [];
	}

	return session.action_log || [];
};

export const updateSessionResult = async (
	sessionId: string,
	score: number,
	feedback: Record<string, any>,
	disableReview: boolean
) => {
	const { data, error } = await client
		.from('sessions')
		.update({ score, feedback, is_feedback_confirmed: disableReview })
		.eq('id', sessionId)
		.eq('is_deleted', false);

	if (error) {
		throw new Error(`Error updating session result: ${error.message}`);
	}

	return true;
};

export const getAssignmentByCaseAndClass = async (
	caseId: string,
	classId: string
): Promise<{ is_review_skipped: boolean } | null> => {
	const { data, error } = await client
		.from('case_assignments')
		.select('is_review_skipped')
		.eq('case_id', caseId)
		.eq('class_id', classId)
		.eq('is_deleted', false)
		.single();

	if (error) {
		// Assignment not found (e.g., practice case) - this is valid
		return null;
	}

	return data;
};

export const getInvestigations = async (): Promise<InvestigationModel[]> => {
	const { data, error } = await client
		.from('investigations')
		.select(
			`
			id,
			name,
			type,
			default_result
			`
		)
		.eq('is_deleted', false)
		.order('name', { ascending: true });
	if (error) {
		throw new Error(`Error fetching investigations: ${error.message}`);
	}

	return data;
};
