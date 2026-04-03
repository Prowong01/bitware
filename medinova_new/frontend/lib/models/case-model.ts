import { BaseListingRequestModel } from "./base-model";
import {
	CaseAssignmentStatus,
	CaseCategory,
	CaseDifficulty,
	CaseVisibility,
	Gender,
	InvestigationType,
} from "./enum";
import { InstitutionModel } from "./institution-model";
import { UserProfileModel } from "./user-model";

// Entity Model
export interface Case {
	id: string;
	case_name: string;
	case_difficulty: CaseDifficulty;
	visibility: CaseVisibility | null;
	creator_id: string;
	institution_id: string | null;
	case_category: string | null;
	patient_data: Patient | null;
	current_medications: Medication[];
	documentations: Documentation[];
	specialized_investigations?: SpecializedInvestigation[];
	examinations?: Examination[];
	assignments: number | null;
	feedback_prompt: string | null;
	recommended_max_attempt: number | null;
	recommended_max_duration: number | null;
	bleep_message?: string | null;
	is_deleted: boolean;
	deleted_at: string | null;
}

export interface Patient {
	name: string;
	age: number;
	gender: Gender;
	height: string;
	weight: string;
	chief_complaint: string;
	background: string;
	instructions: string;
	diagnosis: string;
	date_of_birth: string;
	allergies: string;
	resuscitation_status: string;
	hospital_number: string;
	vital_signs: PatientVitalSigns;
}

export interface PatientVitalSigns {
	temperature: string;
	blood_pressure: string;
	heart_rate: string;
	respiratory_rate: string;
	oxygen_saturation: string;
}

export interface Medication {
	id: string;
	name: string;
	dosage: string;
	frequency: string;
	route: string;
	duration: string;
	instructions?: string;
	prn: boolean;
}

export interface Documentation {
	id: string;
	type: string;
	title: string;
	content: string;
	created_at: string;
	author?: string;
	is_draft: boolean;
}

export interface SpecializedInvestigation {
	investigation_id: string;
	investigation_name: string;
	type: InvestigationType | null;
	result: string;
}

export interface Examination {
	part: string;
	findings: string;
}

// DTO
export interface CreateCaseModel {
	case_name: string;
	case_difficulty: CaseDifficulty;
	visibility: CaseVisibility | null;
	creator_id: string;
	institution_id: string | null;
	case_category: string | null;
	patient_data: Patient | null;
	current_medications: Medication[];
	documentations: Documentation[];
	specialized_investigations?: SpecializedInvestigation[];
	examinations?: Examination[];
	assignments: number | null;
	feedback_prompt: string | null;
	recommended_max_attempt: number | null;
	recommended_max_duration: number | null;
	bleep_message?: string | null;
}

export interface UpdateCaseModel {
	case_name: string;
	case_difficulty: CaseDifficulty;
	visibility: CaseVisibility | null;
	creator_id: string;
	institution_id: string | null;
	case_category: string | null;
	patient_data: Patient | null;
	current_medications: Medication[];
	documentations: Documentation[];
	examinations?: Examination[];
	assignments: number | null;
	recommended_max_attempt: number | null;
	recommended_max_duration: number | null;
	feedback_prompt: string | null;
	bleep_message?: string | null;
	updated_at: string | null;
}

export interface CaseModel {
	id: string;
	case_name: string;
	case_difficulty: CaseDifficulty;
	visibility: CaseVisibility | null;
	creator: UserProfileModel;
	institution: InstitutionModel | null;
	created_at: string | null;
	updated_at: string | null;
	case_category: CaseCategory | null;
	patient_data: Patient | null;
	current_medications: Medication[];
	documentations: Documentation[];
	examinations?: Examination[];
	assignments: number | null;
	feedback_prompt: string | null;
	recommended_max_attempt: number | null;
	recommended_max_duration: number | null;
	bleep_message?: string | null;
}

// Extended Model for UI
export interface PublicCaseModel {
	id: string;
	case_name: string;
	case_difficulty: CaseDifficulty;
	case_category: CaseCategory | null;
	created_at: string | null;
	recommended_max_attempt: number | null;
	recommended_max_duration: number | null;
	total_attempts: number;
	student_attempts: number;
	student_id: string | null;
	patient_name: string | null;
	patient_age: number | null;
	bleep_message?: string | null;
	latest_score: number | null;
}

// Request Models
export interface CaseGenerationRequest {
	prompt: string;
	difficulty?: CaseDifficulty;
	category?: string;
}

export interface CaseListingRequestModel extends BaseListingRequestModel {
	sortBy: "case_name" | "case_difficulty" | "created_at";
	difficulty: CaseDifficulty[] | null;
	visibility: CaseVisibility[] | null;
	category: string[] | null;
	creator_id: string | null;
	institution_id: string | null;
	search: string | null;
	status: CaseAssignmentStatus[] | null;
}

export interface PublicCaseListingRequestModel extends BaseListingRequestModel {
	sortBy: "most_popular" | "newest" | "shortest_time";
	student_id: string;
	difficulty: CaseDifficulty[] | null;
	category: string[] | null;
	search: string | null;
}

// Response Models
export interface CaseGenerationResponse {
	case_name: string;
	case_difficulty: CaseDifficulty;
	case_category: string | null;
	patient_data: Patient | null;
	current_medications: Medication[];
	documentations?: Documentation[];
	feedback_prompt: string | null;
	specialized_investigations?: SpecializedInvestigation[];
	examinations?: Examination[];
	recommended_max_attempt: number | null;
	recommended_max_duration: number | null;
	bleep_message?: string | null;
	generation_metadata?: Record<string, any>;
}
