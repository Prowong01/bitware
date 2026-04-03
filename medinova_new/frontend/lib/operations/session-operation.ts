import { ListingModel } from "../models/base-model";
import { SessionCompletionStatus, SortOrder } from "../models/enum";
import {
	CreateSessionModel,
	SessionListingRequestModel,
	SessionModel,
	UpdateSessionModel,
} from "../models/session-model";
import { createClient } from "../supabase/client";

export class SessionOperation {
	private supabase = createClient();

	async createSession(model: CreateSessionModel): Promise<string> {
		const { data, error } = await this.supabase
			.from("sessions")
			.insert(model)
			.select("id")
			.single();

		if (error) {
			console.error("Error creating session:", error);
			throw new Error("Failed to create session");
		}

		return data.id;
	}

	async updateSession(id: string, model: UpdateSessionModel): Promise<string> {
		const { data, error } = await this.supabase
			.from("sessions")
			.update(model)
			.eq("id", id)
			.eq("is_deleted", false)
			.select("id")
			.single();

		if (error) {
			console.error("Error updating session:", error);
			throw new Error("Failed to update session");
		}

		return data.id;
	}

	async deleteSession(id: string): Promise<boolean> {
		const { error } = await this.supabase
			.from("sessions")
			.update({
				is_deleted: true,
				deleted_at: new Date().toISOString(),
			})
			.eq("id", id)
			.eq("is_deleted", false);

		if (error) {
			console.error("Error deleting session:", error);
			throw new Error("Failed to delete session");
		}

		return true;
	}

	async getSessionById(id: string): Promise<SessionModel | null> {
		const { data, error } = (await this.supabase
			.from("sessions")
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
					feedback_prompt
				),
				student:student_id!left (
					id,
					role,
					profile_institutions!left (institution_id),
					user_details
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
				conversation_log,
				score,
				completed_at,
				created_at,
				start_time,
				is_new,
				duration,
				max_duration,
				actions,
				action_log,
				feedback,
				completion_status,
				is_feedback_confirmed
				`
			)
			.eq("id", id)
			.eq("is_deleted", false)
			.single()) as { data: SessionModel | null; error: any };

		if (error) {
			console.error("Error fetching session:", error);
			return null;
		}

		return data;
	}

	async getSessions(
		model: SessionListingRequestModel
	): Promise<ListingModel<SessionModel>> {
		let query = this.supabase
			.from("sessions")
			.select(
				`
				id,
				case:case_id!inner (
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
					case_category,
					patient_data,
					current_medications,
					documentations,
					assignments,
					feedback_prompt
				),
				student:student_id!left (
					id,
					role,
					profile_institutions!left (institution_id),
					user_details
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
				conversation_log,
				score,
				completed_at,
				created_at,
				start_time,
				is_new,
				duration,
				max_duration,
				actions,
				action_log,
				feedback,
				completion_status,
				is_feedback_confirmed
				`
			)
			.eq("is_deleted", false);

		if (model.search) {
			query = query.or(
				`case.case_name.ilike.%${model.search}%,case.case_category.ilike.%${model.search}%`
			);
		}

		if (model.case_difficulty && model.case_difficulty.length > 0) {
			query = query.in("case.case_difficulty", model.case_difficulty);
		}

		if (model.case_category && model.case_category.length > 0) {
			query = query.in("case.case_category", model.case_category);
		}

		if (model.student_id && model.student_id.length > 0) {
			query = query.in("student_id", model.student_id);
		}

		if (model.class_id && model.class_id.length > 0) {
			query = query.in("class_id", model.class_id);
		}

		if (model.completion_status && model.completion_status.length > 0) {
			query = query.in("completion_status", model.completion_status);
		}

		if (model.is_feedback_confirmed != null) {
			query = query.eq("is_feedback_confirmed", model.is_feedback_confirmed);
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
			data: SessionModel[];
			count: number | null;
			error: any;
		};

		if (error) {
			console.error("Error fetching sessions:", error);
			throw new Error("Failed to fetch sessions");
		}

		const result: ListingModel<SessionModel> = {
			pageIndex: Math.floor(model.skip / model.take) + 1,
			data: data,
			totalCount: count || 0,
			take: model.take,
			totalPages: Math.ceil((count || 0) / model.take),
		};

		return result;
	}

	async getActiveSessionIdByCaseIdAndStudentId(
		caseId: string,
		studentId: string
	): Promise<string> {
		const { data, error } = await this.supabase
			.from("sessions")
			.select("id")
			.eq("case_id", caseId)
			.eq("student_id", studentId)
			.eq("completion_status", SessionCompletionStatus.IN_PROGRESS)
			.eq("is_deleted", false)
			.single();

		if (error) {
			console.error("Error fetching active session:", error);
			throw new Error("Failed to fetch active session");
		}

		return data.id;
	}
}
