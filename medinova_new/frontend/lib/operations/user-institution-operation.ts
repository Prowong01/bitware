import { InstitutionApprovalStatus } from "../models/enum";
import {
	CreateUserInstitutionModel,
	UserInstitutionModel,
} from "../models/user-institution-model";
import { createClient } from "../supabase/client";

export class UserInstitutionOperation {
	private supabase = createClient();

	async bulkCreateUserInstitutions(
		models: CreateUserInstitutionModel[]
	): Promise<boolean> {
		const { error } = await this.supabase
			.from("profile_institutions")
			.insert(models);

		if (error) {
			console.error("Error creating user institutions:", error);
			throw new Error("Failed to create user institutions");
		}

		return true;
	}

	async approveUserInstitution(id: string): Promise<boolean> {
		const { error } = await this.supabase
			.from("profile_institutions")
			.update({
				status: InstitutionApprovalStatus.APPROVED,
				confirmed_at: new Date().toISOString(),
			})
			.eq("id", id)
			.eq("is_deleted", false);

		console.log(id);

		if (error) {
			console.error("Error approving user institution:", error);
			throw new Error("Failed to approve user institution");
		}

		return true;
	}

	async rejectUserInstitution(id: string): Promise<boolean> {
		const { error } = await this.supabase
			.from("profile_institutions")
			.update({
				status: InstitutionApprovalStatus.REJECTED,
				confirmed_at: new Date().toISOString(),
			})
			.eq("id", id)
			.eq("is_deleted", false);

		if (error) {
			console.error("Error rejecting user institution:", error);
			throw new Error("Failed to reject user institution");
		}

		return true;
	}

	async getUserInstitutionsApplicationByInstitutionId(
		institution_id: string
	): Promise<UserInstitutionModel[]> {
		const { data, error } = (await this.supabase
			.from("profile_institutions")
			.select(
				`
                id,
                profile:profile_id!left (
                    id,
                    role,
                    user_details
                ),
                institution:institution_id!left (
                    id,
                    name,
                    domain,
                    subscription_tier,
                    created_at,
                    updated_at
                ),
                status,
                created_at 
                `
			)
			.eq("institution_id", institution_id)
			.eq("status", InstitutionApprovalStatus.PENDING)
			.eq("is_deleted", false)) as { data: UserInstitutionModel[]; error: any };

		if (error) {
			console.error("Error fetching user institutions:", error);
			throw new Error("Failed to fetch user institutions");
		}

		return data as UserInstitutionModel[];
	}

	async getUserInstitutionsByProfileId(
		profile_id: string
	): Promise<UserInstitutionModel[]> {
		const { data, error } = (await this.supabase
			.from("profile_institutions")
			.select(
				`
                id,
                profile:profile_id!left (
                    id,
                    role,
                    user_details
                ),
                institution:institution_id!left (
                    id,
                    name,
                    domain,
                    subscription_tier,
                    created_at,
                    updated_at
                ),
                status,
                created_at 
                `
			)
			.eq("profile_id", profile_id)
			.in("status", [
				InstitutionApprovalStatus.APPROVED,
				InstitutionApprovalStatus.PENDING,
			])
			.eq("is_deleted", false)) as { data: UserInstitutionModel[]; error: any };

		if (error) {
			console.error("Error fetching user institutions:", error);
			throw new Error("Failed to fetch user institutions");
		}

		return data as UserInstitutionModel[];
	}
}
