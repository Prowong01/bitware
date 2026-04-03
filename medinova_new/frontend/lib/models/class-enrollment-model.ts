import { ClassModel } from "./class-model";
import { ClassStatus } from "./enum";
import { UserProfileModel } from "./user-model";

// Entity Model
export class ClassEnrollment {
	id: string;
	class_id: string;
	student_id: string;
	enrolled_at: string | null;
	is_deleted: boolean;
	deleted_at: string | null;
}

// DTO
export interface CreateClassEnrollmentModel {
	class_id: string;
	student_id: string;
	enrolled_at: string | null;
}

export interface ClassEnrollmentModel {
	id: string;
	class: ClassModel;
	student: UserProfileModel;
	enrolled_at: string | null;
}

// Extended Model for UI
export interface StudentClassEnrollment {
	id: string;
	class_id: string;
	student_id: string;
	class_name: string;
	instructor_name: string;
	enrolled_at: string;
	class_status: ClassStatus;
}

// Request Models

// Response Models
