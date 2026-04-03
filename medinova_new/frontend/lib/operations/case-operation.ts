import { ListingModel } from "../models/base-model";
import {
	CaseListingRequestModel,
	CaseModel,
	CreateCaseModel,
	PublicCaseListingRequestModel,
	PublicCaseModel,
	SpecializedInvestigation,
	UpdateCaseModel,
} from "../models/case-model";
import { SortOrder } from "../models/enum";
import { createClient } from "../supabase/client";

export class CaseOperation {
	private supabase = createClient();

	async createCase(model: CreateCaseModel): Promise<string> {
		const { specialized_investigations, ...caseModel } = model;

		const { data, error } = await this.supabase
			.from("cases")
			.insert({
				...caseModel,
				created_at: new Date().toISOString(),
			})
			.select("id")
			.single();

		if (error) {
			console.error("Error creating case:", error);
			throw new Error("Failed to create case");
		}

		if (specialized_investigations && specialized_investigations.length > 0) {
			const { error: investigationError } = await this.supabase
				.from("case_investigations")
				.insert(
					specialized_investigations.map((inv) => ({
						investigation_id: inv.investigation_id,
						case_id: data.id,
						result: inv.result || "",
						created_at: new Date().toISOString(),
					}))
				);

			if (investigationError) {
				console.error(
					"Error creating case investigations:",
					investigationError
				);
				throw new Error("Failed to create case investigations");
			}
		}

		return data.id;
	}

	async updateCase(
		id: string,
		model: UpdateCaseModel,
		investigations: SpecializedInvestigation[]
	): Promise<string> {
		const { data, error } = await this.supabase
			.from("cases")
			.update(model)
			.eq("id", id)
			.eq("is_deleted", false)
			.select("id")
			.single();

		if (error) {
			console.error("Error updating case:", error);
			throw new Error("Failed to update case");
		}

		// Handle specialized investigations
		if (investigations && investigations.length > 0) {
			// Fetch existing investigations for the case
			const { data: existingInvestigations, error: fetchError } =
				await this.supabase
					.from("case_investigations")
					.select("id, investigation_id")
					.eq("case_id", id)
					.eq("is_deleted", false);

			if (fetchError) {
				console.error("Error fetching existing investigations:", fetchError);
				throw new Error("Failed to fetch existing investigations");
			}

			const existingInvestigationMap = new Map(
				existingInvestigations?.map((inv) => [inv.investigation_id, inv.id])
			);

			const investigationsToInsert = investigations.filter(
				(inv) => !existingInvestigationMap.has(inv.investigation_id)
			);

			const investigationsToUpdate = investigations.filter((inv) =>
				existingInvestigationMap.has(inv.investigation_id)
			);

			const investigationsToDelete = existingInvestigations?.filter(
				(inv) =>
					!investigations.find(
						(i) => i.investigation_id === inv.investigation_id
					)
			);

			// Insert new investigations
			if (investigationsToInsert.length > 0) {
				const { error: insertError } = await this.supabase
					.from("case_investigations")
					.insert(
						investigationsToInsert.map((inv) => ({
							investigation_id: inv.investigation_id,
							case_id: id,
							result: inv.result || "",
							created_at: new Date().toISOString(),
						}))
					);

				if (insertError) {
					console.error("Error inserting investigations:", insertError);
					throw new Error("Failed to insert investigations");
				}
			}

			// Update existing investigations
			for (const inv of investigationsToUpdate) {
				const investigationId = existingInvestigationMap.get(
					inv.investigation_id
				);
				if (investigationId) {
					const { error: updateError } = await this.supabase
						.from("case_investigations")
						.update({ result: inv.result || "" })
						.eq("id", investigationId)
						.eq("is_deleted", false);
					if (updateError) {
						console.error("Error updating investigation:", updateError);
						throw new Error("Failed to update investigation");
					}
				}
			}

			// Delete removed investigations
			if (investigationsToDelete && investigationsToDelete.length > 0) {
				const { error: deleteError } = await this.supabase
					.from("case_investigations")
					.update({
						is_deleted: true,
						deleted_at: new Date().toISOString(),
					})
					.in(
						"id",
						investigationsToDelete.map((inv) => inv.id)
					)
					.eq("is_deleted", false);

				if (deleteError) {
					console.error("Error deleting investigations:", deleteError);
					throw new Error("Failed to delete investigations");
				}
			}
		}

		return data.id;
	}

	async deleteCase(id: string): Promise<boolean> {
		const { data, error } = await this.supabase.rpc("delete_case_transaction", {
			p_case_id: id,
		});

		if (error) {
			console.error("Error deleting case:", error);
			throw new Error("Failed to delete case");
		}

		return data;
	}

	async getCaseById(id: string): Promise<CaseModel> {
		const { data, error } = (await this.supabase
			.from("cases")
			.select(
				`
				id,
				case_name,
				case_difficulty,
				visibility,
				creator:creator_id!left (
					id,
					role,
					profile_institutions!left (institution_id),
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
				created_at,
				updated_at,
				case_category,
				patient_data,
				current_medications,
				documentations,
				examinations,
				assignments,
				recommended_max_attempt,
				recommended_max_duration,
				feedback_prompt,
				bleep_message
				`
			)
			.eq("id", id)
			.eq("is_deleted", false)
			.single()) as { data: CaseModel; error: any };

		if (error) {
			console.error("Error fetching case:", error);
			throw new Error("Failed to fetch case");
		}

		return data;
	}

	async getCases(
		model: CaseListingRequestModel
	): Promise<ListingModel<CaseModel>> {
		let query = this.supabase
			.from("cases")
			.select(
				`
				id,
				case_name,
				case_difficulty,
				visibility,
				creator:creator_id!left (
					id,
					role,
					profile_institutions!left (institution_id),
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
				created_at,
				updated_at,
				case_category,
				patient_data,
				current_medications,
				documentations,
				examinations,
				assignments,
				recommended_max_attempt,
				recommended_max_duration,
				feedback_prompt,
				bleep_message
				`,
				{ count: "exact" }
			)
			.eq("is_deleted", false);

		if (model.search) {
			query = query.ilike("case_name", `%${model.search}%`);
		}

		if (model.difficulty && model.difficulty.length > 0) {
			query = query.in("case_difficulty", model.difficulty);
		}

		if (model.visibility && model.visibility.length > 0) {
			query = query.in("visibility", model.visibility);
		}

		if (model.category && model.category.length > 0) {
			query = query.in("case_category", model.category);
		}

		if (model.creator_id) {
			query = query.eq("creator_id", model.creator_id);
		}

		if (model.institution_id) {
			query = query.eq("institution_id", model.institution_id);
		}

		if (model.sortBy) {
			query = query.order(model.sortBy, {
				ascending: model.sortOrder === SortOrder.ASC,
			});
		} else {
			query = query.order("created_at", { ascending: false });
		}

		if (model.skip != null && model.take != null) {
			query = query.range(model.skip, model.skip + model.take - 1);
		}

		const { data, count, error } = (await query) as {
			data: CaseModel[];
			count: number | null;
			error: any;
		};

		if (error) {
			console.error("Error fetching cases:", error);
			throw new Error("Failed to fetch cases");
		}

		const result: ListingModel<CaseModel> = {
			pageIndex: Math.floor(model.skip / model.take) + 1,
			data: data,
			totalCount: count || 0,
			take: model.take,
			totalPages: Math.ceil((count || 0) / model.take),
		};

		return result;
	}

	async getPublicCases(
		model: PublicCaseListingRequestModel
	): Promise<ListingModel<PublicCaseModel>> {
		let query = this.supabase.rpc("get_public_cases_with_attempts", {
			student_id_param: model.student_id,
		});
		// .select("*", { count: "exact" });
		// .or(`student_id.eq.${model.student_id},student_id.is.null`);

		if (model.search) {
			query = query.ilike("case_name", `%${model.search}%`);
		}

		if (model.difficulty && model.difficulty.length > 0) {
			query = query.in("case_difficulty", model.difficulty);
		}

		if (model.category && model.category.length > 0) {
			query = query.in("case_category", model.category);
		}

		if (model.sortBy) {
			if (model.sortBy === "most_popular") {
				query = query.order("total_attempts", { ascending: false });
			} else if (model.sortBy === "newest") {
				query = query.order("created_at", { ascending: false });
			} else if (model.sortBy === "shortest_time") {
				query = query.order("recommended_max_duration", { ascending: true });
			}
		} else {
			query = query.order("created_at", { ascending: false });
		}

		if (model.skip != null && model.take != null) {
			query = query.range(model.skip, model.skip + model.take - 1);
		}

		const { data, error } = await query;

		if (error) {
			console.error("Error fetching public cases:", error);
			throw new Error("Failed to fetch public cases");
		}

		const result: ListingModel<PublicCaseModel> = {
			pageIndex: Math.floor(model.skip / model.take) + 1,
			data: data as PublicCaseModel[],
			totalCount: data.length || 0,
			take: model.take,
			totalPages: Math.ceil((data.length || 0) / model.take),
		};

		return result;
	}
}
