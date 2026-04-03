// Entity Model
export interface UserProfile {
	id: string;
	role: string;
	user_details: UserDetails;
	created_at: string | null;
	updated_at: string | null;
}

export interface UserDetails {
	email: string;
	full_name: string;
	avatar_url: string | null;
}

// DTO
export interface UserProfileModel {
	id: string;
	role: string;
	profile_institutions?: { institution_id: string }[];
	user_details: UserDetails;
}

// Extended Model for UI
export interface Student {
	id: string;
	email: string;
	full_name: string;
	user_details: UserDetails;
}

export interface StudentRosterData {
	id: string;
	student_id: string;
	enrolled_at: string;
	full_name: string | null;
	email: string;
	role: string;
}
