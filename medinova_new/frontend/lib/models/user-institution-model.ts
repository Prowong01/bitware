import { InstitutionApprovalStatus } from "./enum";
import { InstitutionModel } from "./institution-model";
import { UserProfileModel } from "./user-model";

// Entity Model
export interface UserInstitution {
	id: string;
	profile_id: string;
	institution_id: string;
	status: InstitutionApprovalStatus;
	created_at: string | null;
	confirmed_at: string | null;
	is_deleted: boolean;
	deleted_at: string | null;
}

// DTO
export interface CreateUserInstitutionModel {
	profile_id: string;
	institution_id: string;
	status: InstitutionApprovalStatus;
}

export interface UserInstitutionModel {
	id: string;
	profile: UserProfileModel;
	institution: InstitutionModel;
	status: InstitutionApprovalStatus;
	created_at: string | null;
}
