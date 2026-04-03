import { BaseListingRequestModel } from "./base-model";
import { ClassStatus } from "./enum";
import { InstitutionModel } from "./institution-model";
import { UserProfileModel } from "./user-model";

// Entity Model
export interface Class {
	id: string;
	name: string;
	description: string | null;
	educator_id: string;
	institution_id: string | null;
	created_at: string | null;
	updated_at: string | null;
	class_status: ClassStatus | null;
	is_deleted: boolean;
	deleted_at: string | null;
}

// DTO
export interface CreateClassModel {
	name: string;
	description: string | null;
	educator_id: string;
	institution_id: string | null;
	class_status: ClassStatus | null;
}

export interface UpdateClassModel {
	name?: string;
	description?: string | null;
	institution_id?: string | null;
	class_status?: ClassStatus | null;
}

export interface ClassModel {
	id: string;
	name: string;
	description: string | null;
	educator: UserProfileModel[];
	institution: InstitutionModel[] | null;
	created_at: string | null;
	updated_at: string | null;
	class_status: ClassStatus | null;
}

// Extended Model for UI
export interface ClassModelWithCounts extends ClassModel {
	student_count: number; // This will be calculated from class_enrollments
	cases_assigned_count: number; // This will be calculated from case_assignments
}

export interface ClassModelWithEnrollments extends ClassModel {
	class_enrollments: { student_id: string }[] | null;
	case_assignments: { id: string }[] | null;
}

// Request Models
export interface ClassListingRequestModel extends BaseListingRequestModel {
	sortBy:
		| "name"
		| "created_at"
		| "class_status"
		| "institution_name"
		| "educator_name";
	class_status: ClassStatus[] | null;
	institution_id: string[] | null;
	educator_id: string[] | null;
	search: string | null;
}

// Response Models
