import { ListingModel } from "../models/base-model";
import {
	CaseAssignmentModel,
	CreateCaseAssignmentModel,
	StudentAssignedCase,
	StudentAssignedCaseListingRequestModel,
} from "../models/case-assignment-model";
import { CaseAssignmentStatus } from "../models/enum";
import { createClient } from "../supabase/client";

export class CaseAssignmentOperation {
	private supabase = createClient();

	async createCaseAssignment(
		model: CreateCaseAssignmentModel
	): Promise<string> {
		const { data, error } = await this.supabase
			.from("case_assignments")
			.insert(model)
			.select("id")
			.single();

		if (error) {
			console.error("Error creating case assignment:", error);
			throw new Error("Failed to create case assignment");
		}

		const { count: assignments, error: assignmentsError } = await this.supabase
			.from("case_assignments")
			.select("id", { count: "exact", head: true })
			.eq("case_id", model.case_id);

		if (assignmentsError) {
			console.error("Error fetching assignment count:", assignmentsError);
			throw new Error("Failed to fetch assignment count");
		}

		if (assignments !== null) {
			const { error: updateError } = await this.supabase
				.from("cases")
				.update({ assignments: assignments })
				.eq("id", model.case_id);

			if (updateError) {
				console.error("Error updating assignment count:", updateError);
				throw new Error("Failed to update assignment count");
			}
		}

		return data.id;
	}

	async getCaseAssignmentById(id: string): Promise<CaseAssignmentModel | null> {
		const { data, error } = (await this.supabase
			.from("case_assignments")
			.select(
				`
				id,
				case:case_id!left (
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
					assignments,
					recommended_max_attempt,
					recommended_max_duration,
					feedback_prompt
				),
				class:class_id!left (
					id,
					name,
					description,
					educator:educator_id!left (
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
					class_status
				),
				assigned_by:assigned_by!left (
					id,
					role,
					profile_institutions!left (institution_id),
					user_details
				),
				due_date,
				max_attempts,
				created_at,
				max_duration
				`
			)
			.eq("id", id)
			.single()) as { data: CaseAssignmentModel; error: any };

		if (error) {
			console.error("Error fetching case assignment:", error);
			return null;
		}

		return data;
	}

	async deleteCaseAssignmentByClass(): Promise<boolean> {
		// Implement delete logic if needed
		return true;
	}

	async getCaseAssignmentsByStudentId(
		studentId: string,
		params: StudentAssignedCaseListingRequestModel
	): Promise<ListingModel<StudentAssignedCase>> {
		let query = this.supabase
			.from("student_assigned_case_view")
			.select("*", { count: "exact" })
			.eq("student_id", studentId);

		if (params.search) {
			query = query.ilike("case_name", `%${params.search}%`);
		}

		if (params.status && params.status.length > 0) {
			if (params.status.includes(CaseAssignmentStatus.OVERDUE)) {
				query = query.or(
					`is_overdue.eq.true,and(completion_status.in.(${params.status.join(
						","
					)},is_overdue.eq.false))`
				);
			} else {
				query = query
					.in("completion_status", params.status)
					.eq("is_overdue", false);
			}
		}

		if (params.sortBy) {
			query = query.order(params.sortBy, {
				ascending: params.sortOrder === "asc",
			});
		} else {
			query = query.order("due_date", { ascending: false });
		}

		if (params.skip != null && params.take != null) {
			query = query.range(params.skip, params.skip + params.take - 1);
		}

		const { data, count, error } = await query;

		if (error) {
			throw new Error(error.message);
		}

		const result: ListingModel<StudentAssignedCase> = {
			pageIndex: Math.floor(params.skip / params.take) + 1,
			data: data as StudentAssignedCase[],
			totalCount: count || 0,
			take: params.take,
			totalPages: Math.ceil((count || 0) / params.take),
		};

		return result;
	}

	async getCaseAssignmentsByEducatorId(
		educatorId: string,
		params: StudentAssignedCaseListingRequestModel
	): Promise<ListingModel<StudentAssignedCase>> {
		let query = this.supabase
			.from("student_assigned_case_view")
			.select("*", { count: "exact" })
			.eq("instructor_id", educatorId);

		if (params.search) {
			query = query.ilike("case_name", `%${params.search}%`);
		}

		if (params.status && params.status.length > 0) {
			if (params.status.includes(CaseAssignmentStatus.OVERDUE)) {
				query = query.or(
					`is_overdue.eq.true,and(completion_status.in.(${params.status.join(
						","
					)},is_overdue.eq.false))`
				);
			} else {
				query = query
					.in("completion_status", params.status)
					.eq("is_overdue", false);
			}
		}

		if (params.sortBy) {
			query = query.order(params.sortBy, {
				ascending: params.sortOrder === "asc",
			});
		} else {
			query = query.order("due_date", { ascending: false });
		}

		if (params.skip != null && params.take != null) {
			query = query.range(params.skip, params.skip + params.take - 1);
		}

		const { data, count, error } = await query;

		if (error) {
			throw new Error(error.message);
		}

		const result: ListingModel<StudentAssignedCase> = {
			pageIndex: Math.floor(params.skip / params.take) + 1,
			data: data as StudentAssignedCase[],
			totalCount: count || 0,
			take: params.take,
			totalPages: Math.ceil((count || 0) / params.take),
		};

		return result;
	}

	async verifyStudentAccessToCase(
		studentId: string,
		caseId: string
	): Promise<boolean> {
		console.log(studentId, caseId);
		const { data, error } = await this.supabase
			.from("student_assigned_case_view")
			.select("id")
			.eq("student_id", studentId)
			.eq("id", caseId)
			.in("completion_status", [
				CaseAssignmentStatus.NOT_STARTED,
				CaseAssignmentStatus.IN_PROGRESS,
			])
			.eq("is_overdue", false);

		if (error) {
			console.error("Error verifying student access:", error);
			return false;
		}

		return data !== null && data.length > 0;
	}
}
