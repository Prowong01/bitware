import {
	CaseInvestigationModel,
	CreateCaseInvestigationModel,
	UpdateCaseInvestigationModel,
} from "../models/case-investigation-model";
import { createClient } from "../supabase/client";

export class CaseInvestigationOperation {
	private supabase = createClient();

	async createCaseInvestigation(
		model: CreateCaseInvestigationModel
	): Promise<string> {
		const { data, error } = await this.supabase
			.from("case_investigations")
			.insert(model)
			.select("id")
			.single();

		if (error) {
			console.error("Error creating case investigation:", error);
			throw new Error("Failed to create case investigation");
		}

		return data.id;
	}

	async updateCaseInvestigation(
		id: string,
		model: UpdateCaseInvestigationModel
	): Promise<string> {
		const { data, error } = await this.supabase
			.from("case_investigations")
			.update(model)
			.eq("id", id)
			.eq("is_deleted", false)
			.select("id")
			.single();

		if (error) {
			console.error("Error updating case investigation:", error);
			throw new Error("Failed to update case investigation");
		}

		return data.id;
	}

	async deleteCaseInvestigation(id: string): Promise<boolean> {
		const { error } = await this.supabase
			.from("case_investigations")
			.update({
				is_deleted: true,
				deleted_at: new Date().toISOString(),
			})
			.eq("id", id)
			.eq("is_deleted", false);

		if (error) {
			console.error("Error deleting case investigation:", error);
			throw new Error("Failed to delete case investigation");
		}

		return true;
	}

	async getCaseInvestigationsByCaseId(
		caseId: string
	): Promise<CaseInvestigationModel[]> {
		const { data, error } = (await this.supabase
			.from("case_investigations")
			.select(
				`
                id,
                case_id,
                investigation:investigation_id (
                    id,
                    name,
                    type,
                    category,
                    default_result,
                    created_at,
                    updated_at
                ),
                result
                `
			)
			.eq("case_id", caseId)
			.eq("is_deleted", false)) as {
			data: CaseInvestigationModel[] | null;
			error: any;
		};

		if (error) {
			console.error("Error fetching case investigations by case ID:", error);
			throw new Error("Failed to fetch case investigations");
		}

		return data;
	}
}
