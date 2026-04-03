import { ListingModel } from "../models/base-model";
import {
	InstitutionListingRequestModel,
	InstitutionModel,
	UpdateInstitutionModel,
} from "../models/institution-model";
import { CreateInvestigationModel } from "../models/investigation-model";
import { createClient } from "../supabase/client";

export class InstitutionOperation {
	private supabase = createClient();

	async createInstitution(model: CreateInvestigationModel): Promise<string> {
		const { data, error } = await this.supabase
			.from("institutions")
			.insert(model)
			.select("id")
			.single();

		if (error) {
			console.error("Error creating institution:", error);
			throw new Error("Failed to create institution");
		}

		return data.id;
	}

	async updateInstitution(
		id: string,
		model: UpdateInstitutionModel
	): Promise<string> {
		const { data, error } = await this.supabase
			.from("institutions")
			.update(model)
			.eq("id", id)
			.eq("is_deleted", false)
			.select("id")
			.single();

		if (error) {
			console.error("Error updating institution:", error);
			throw new Error("Failed to update institution");
		}

		return data.id;
	}

	async deleteInstitution(id: string): Promise<boolean> {
		const { error } = await this.supabase
			.from("institutions")
			.update({
				is_deleted: true,
				deleted_at: new Date().toISOString(),
			})
			.eq("id", id)
			.eq("is_deleted", false);

		if (error) {
			console.error("Error deleting institution:", error);
			throw new Error("Failed to delete institution");
		}

		return true;
	}

	async getInstitutionById(id: string): Promise<InstitutionModel | null> {
		const { data, error } = await this.supabase
			.from("institutions")
			.select(
				`
                id,
                name,
                domain,
                subscription_tier,
                created_at,
                updated_at
                `
			)
			.eq("id", id)
			.eq("is_deleted", false)
			.single();

		if (error) {
			console.error("Error fetching institution by ID:", error);
			throw new Error("Failed to fetch institution by ID");
		}

		return data;
	}

	async getInstitutions(
		model: InstitutionListingRequestModel
	): Promise<ListingModel<InstitutionModel>> {
		let query = this.supabase
			.from("institutions")
			.select(
				`
                id,
                name,
                domain,
                subscription_tier,
                created_at,
                updated_at
                `,
				{ count: "exact" }
			)
			.eq("is_deleted", false);

		if (model.search) {
			query = query.or(
				`name.ilike.%${model.search}%,domain.ilike.%${model.search}%,subscription_tier.ilike.%${model.search}%`
			);
		}

		if (model.sortBy) {
			query = query.order(model.sortBy, {
				ascending: model.sortOrder === "asc",
			});
		} else {
			query = query.order("created_at", { ascending: false });
		}

		if (model.skip != null && model.take != null) {
			query = query.range(model.skip, model.skip + model.take - 1);
		}

		const { data, count, error } = (await query) as {
			data: InstitutionModel[];
			count: number | null;
			error: any;
		};

		if (error) {
			console.error("Error fetching institutions:", error);
			throw new Error("Failed to fetch institutions");
		}

		const result: ListingModel<InstitutionModel> = {
			pageIndex: Math.floor(model.skip / model.take) + 1,
			data: data,
			totalCount: count || 0,
			take: model.take,
			totalPages: Math.ceil((count || 0) / model.take),
		};

		return result;
	}
}
