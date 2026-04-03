import { profile } from "console";
import { InstitutionApprovalStatus } from "../models/enum";
import { UserDetails, UserProfileModel } from "../models/user-model";
import { createClient } from "../supabase/client";

export class UserOperation {
	private supabase = createClient();

	async getProfileByUserId(userId: string): Promise<UserProfileModel | null> {
		const { data, error } = await this.supabase
			.from("profiles")
			.select(
				`
				id,
				role,
				user_details,
				profile_institutions!left (institution_id, status, is_deleted)
				`
			)
			.eq("id", userId)
			.eq("profile_institutions.status", InstitutionApprovalStatus.APPROVED)
			.eq("profile_institutions.is_deleted", false)
			.single();

		if (error) {
			console.error("Error fetching user profile:", error);
			throw new Error("Failed to fetch user profile");
		}

		return data;
	}

	async updateUserProfile(id: string, userDetails: UserDetails) {
		const { data, error } = await this.supabase
			.from("profiles")
			.update({ user_details: userDetails })
			.eq("id", id)
			.select()
			.single();
	}

	async getStudentsByClassId(classId: string): Promise<UserProfileModel[]> {
		const { data, error } = await this.supabase
			.from("class_enrollments")
			.select(
				`
                    profiles!inner (
                        id,
                        role,
                        user_details,
						profile_institutions!inner (institution_id, status, is_deleted)
                    )
                `
			)
			.eq("class_id", classId)
			.eq(
				"profiles.profile_institutions.status",
				InstitutionApprovalStatus.APPROVED
			)
			.eq("profiles.profile_institutions.is_deleted", false);

		if (error) {
			console.error("Error fetching students by class ID:", error);
			throw new Error("Failed to fetch students");
		}

		return data.map((item) => item.profiles as any);
	}

	async getStudentsByInstitutionId(
		institutionId: string
	): Promise<UserProfileModel[]> {
		const { data, error } = await this.supabase
			.from("profiles")
			.select(
				`
                    id,
                    role,
                    user_details,
					profile_institutions!inner (institution_id, status, is_deleted)
                `
			)
			.eq("role", "student")
			.eq("profile_institutions.institution_id", institutionId)
			.eq("profile_institutions.status", InstitutionApprovalStatus.APPROVED)
			.eq("profile_institutions.is_deleted", false);

		if (error) {
			console.error("Error fetching students by institution ID:", error);
			throw new Error("Failed to fetch students");
		}

		return data;
	}
}
