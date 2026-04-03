import { BaseListingRequestModel } from "./base-model";
import { CaseModel, Examination, Medication } from "./case-model";
import { ClassModel } from "./class-model";
import {
	CaseCategory,
	CaseDifficulty,
	Sender,
	SessionCompletionStatus,
} from "./enum";
import { SimulationInvestigationResult } from "./investigation-model";
import { UserProfileModel } from "./user-model";

// Entity Model
export interface Session {
	id: string;
	case_id: string;
	student_id: string;
	conversation_log: ConversationLog[] | null;
	score: number | null;
	completed_at: string | null;
	created_at: string | null;
	start_time: string | null;
	is_new: boolean;
	duration: number | null;
	actions: Actions | null;
	action_log: ActionLog[]; // JSON array
	feedback: Feedback | null;
	completion_status: SessionCompletionStatus | null;
	is_deleted: boolean;
	deleted_at: string | null;
}

export interface Actions {
	medications: Medication[];
	investigations: SimulationInvestigationResult[];
	documentations: Documentation[];
	examinations: Examination[];
	last_updated: string;
}

export interface ConversationLog {
	id: string;
	sender: Sender;
	message: string;
	timestamp: string;
}

export interface ActionLog {
	action: string;
	timestamp: string;
	details:
		| OrderInvestigationActionDetails
		| MedicationActionDetails
		| DocumentationActionDetails
		| RecordExaminationActionDetails
		| ExaminationActionDetails;
}

export interface OrderInvestigationActionDetails {
	investigation: string;
	result?: string;
}

export interface MedicationActionDetails {
	medication: Medication;
}

export interface DocumentationActionDetails {
	documentation: Documentation;
}

export interface RecordExaminationActionDetails {
	examination: Examination;
}

export interface ExaminationActionDetails {
	examination: Examination;
}

export interface Documentation {
	id: string;
	type: string | null;
	title: string | null;
	content: string | null;
	created_at: string | null;
	author: string | null;
	is_draft: boolean;
}

export interface FeedbackScore {
	comment: string;
	score?: number;
}

export interface FeedbackSummary {
	case_summary: string;
	learning_point: string;
}

export interface CommunicationFeedback {
	clarity: FeedbackScore;
	empathy: FeedbackScore;
	jargon: FeedbackScore;
}

export interface Feedback {
	communication_skills: CommunicationFeedback;
	clinical_skills: FeedbackScore;
	investigations: FeedbackScore;
	documentation: FeedbackScore;
	overall: FeedbackScore;
	summary: FeedbackSummary;
}

// DTO
export interface SessionModel {
	id: string;
	case: CaseModel;
	student: UserProfileModel;
	class: ClassModel;
	conversation_log: ConversationLog[] | null;
	score: number | null;
	completed_at: string | null;
	created_at: string | null;
	start_time: string | null;
	is_new: boolean;
	duration: number | null;
	max_duration: number | null;
	actions: Actions | null;
	action_log: ActionLog[] | null;
	feedback: Feedback | null;
	completion_status: SessionCompletionStatus | null;
	is_feedback_confirmed: boolean;
}

export interface CreateSessionModel {
	case_id: string;
	student_id: string;
	class_id?: string;
	max_duration?: number | null;
	is_new: boolean;
	conversation_log?: ConversationLog[] | null;
	score?: number | null;
	completed_at?: string | null;
	duration?: number | null;
	action_log?: ActionLog[] | null;
	feedback?: Feedback | null;
	completion_status?: SessionCompletionStatus | null;
}

export interface UpdateSessionModel {
	conversation_log?: ConversationLog[] | null;
	score?: number | null;
	completed_at?: string | null;
	duration?: number | null;
	action_log?: ActionLog[] | null;
	feedback?: Feedback | null;
	completion_status?: SessionCompletionStatus | null;
	is_feedback_confirmed?: boolean;
}

// Extended Model for UI
export interface SessionHistoryItem {
	id: string;
	caseTitle: string;
	patientName: string;
	patientAge: number;
	course: string;
	instructor: string;
	completedDate: string;
	duration: string;
	score: number;
	status: string;
	attempt: number;
	actions: string;
	is_feedback_confirmed: boolean;
}

export interface CategoryProgress {
	category: string;
	totalScore: number;
	total: number;
	percentage: number;
}

export interface DomainScore {
	domain: string;
	totalScore: number;
	count: number;
	percentage: number;
}

// Request Models
export interface SessionListingRequestModel extends BaseListingRequestModel {
	sortBy: "created_at" | "score" | "duration" | "case_name" | "completed_at";
	search: string | null;
	case_difficulty: CaseDifficulty[] | null;
	case_category: CaseCategory[] | null;
	student_id: string[] | null;
	class_id: string[] | null;
	is_feedback_confirmed: boolean | null;
	completion_status: SessionCompletionStatus[] | null;
}

export interface ScoringRequest {
	session_id: string;
}

export interface PatientSimulationRequest {
	session_id: string;
	message: string;
}

export interface FirstMessageRequest {
	case_id: string;
}

export interface SessionCompletionRequest {
	session_id: string;
	status: SessionCompletionStatus;
	duration_minutes: number;
	investigations: SimulationInvestigationResult[];
	medications: Medication[];
}

export interface SessionDataRequest {
	session_id: string;
	investigations?: SimulationInvestigationResult[];
	medications?: Medication[];
	documentations?: Documentation[];
	examinations?: Examination[];
}

export interface SessionActionLogRequest {
	session_id: string;
	action_log: ActionLog;
}

// Response Models
export interface ScoringResponse {
	feedback: Feedback;
}

export interface PatientSimulationResponse {
	patient_response?: string;
	conversation_id?: string;
	timestamp: string;
}

export interface FirstMessageResponse {
	first_message?: string;
	personality_traits?: string;
	timestamp: string;
}

export interface ChatMessage {
	id: string;
	sender: Sender;
	message: string;
	timestamp: string;
}

export interface SessionCompletionResponse {
	session_id: string;
	completed_status: string;
	timestamp: string;
}

export interface SessionActionLogResponse {
	session_id: string;
	timestamp: string;
}

export interface SessionDataResponse {
	session_id: string;
	timestamp: string;
}
