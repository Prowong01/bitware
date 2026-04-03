import { BaseListingRequestModel } from "./base-model";
import { CaseModel } from "./case-model";
import { ClassModel } from "./class-model";
import { CaseAssignmentStatus, CaseDifficulty, SortOrder } from "./enum";
import { UserProfileModel } from "./user-model";

// Entity Model
export interface CaseAssignment {
	id: string;
	case_id: string;
	class_id: string;
	assigned_by: string;
	due_date: string | null;
	max_attempts: number | null;
	created_at: string | null;
	max_duration: number | null;
	is_deleted: boolean;
	deleted_at: string | null;
	is_review_skipped: boolean;
}

// DTO
export interface CreateCaseAssignmentModel {
	case_id: string;
	class_id: string;
	assigned_by: string;
	due_date: string | null;
	max_attempts: number | null;
	max_duration: number | null;
	is_review_skipped: boolean;
}

export interface CaseAssignmentModel {
	id: string;
	case: CaseModel[] | null;
	class: ClassModel[] | null;
	assigned_by: UserProfileModel[] | null;
	due_date: string | null;
	max_attempts: number | null;
	created_at: string | null;
	max_duration: number | null;
}

// Extended Model for UI
export interface StudentAssignedCase {
	id: string;
	case_name: string;
	case_difficulty: CaseDifficulty;
	case_category: string;
	patient_data: any;
	bleep_message?: string | null;
	created_at: string;
	updated_at: string;

	// Assignment details
	assignment_id: string;
	due_date: string;
	max_attempts: number;
	max_duration: number;
	assigned_by: string;
	assigned_at: string;

	// Class and instructor info
	class_id: string;
	class_name: string;
	instructor_id: string;
	instructor_name: string;

	// Student session data
	session_id?: string;
	attempts_made: number;
	completion_status: CaseAssignmentStatus;
	score?: number;
	actions?: any;
	last_session_at?: string;
	duration_minutes?: number;

	// Computed properties
	is_overdue: boolean;
	remaining_attempts: number;
	can_start: boolean;
	days_until_due: number;
}

export interface StudentAssignedCaseFilters {
	search: string;
	sort_by: "due_date" | "case_difficulty" | "created_at";
	sort_order: SortOrder;
}

export interface DashboardCaseAssignment {
	id: string;
	case_name: string;
	class_name: string;
	due_date: string;
	created_at: string;
	status: CaseAssignmentStatus;
}

// Request Models
export interface StudentAssignedCaseListingRequestModel
	extends BaseListingRequestModel {
	search: string | null;
	status: CaseAssignmentStatus[];
	sortBy: "due_date" | "case_difficulty" | "created_at";
}

// Response Models
