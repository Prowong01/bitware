import { ListingModel } from "../models/base-model";
import {
	ClassListingRequestModel,
	ClassModel,
	ClassModelWithEnrollments,
	CreateClassModel,
	UpdateClassModel,
} from "../models/class-model";
import { SortOrder } from "../models/enum";
import { createClient } from "../supabase/client";

export class ClassOperation {
	private supabase = createClient();

	async createClass(model: CreateClassModel): Promise<ClassModel> {
		const { data, error } = await this.supabase
			.from("classes")
			.insert(model)
			.select(
				`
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
				`
			)
			.single();

		if (error) {
			console.error("Error creating class:", error);
			throw new Error("Failed to create class");
		}

		return data;
	}

	async updateClass(id: string, model: UpdateClassModel): Promise<ClassModel> {
		const { data, error } = await this.supabase
			.from("classes")
			.update(model)
			.eq("id", id)
			.eq("is_deleted", false)
			.select(
				`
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
				`
			)
			.single();

		if (error) {
			console.error("Error updating class:", error);
			throw new Error("Failed to update class");
		}

		return data;
	}

	async deleteClass(id: string): Promise<boolean> {
		const { data, error } = await this.supabase.rpc(
			"delete_class_transaction",
			{ class_id: id }
		);

		if (error) {
			console.error("Error deleting class:", error);
			throw new Error("Failed to delete class");
		}

		return data;
	}

	async getClassById(id: string): Promise<ClassModel | null> {
		const { data, error } = await this.supabase
			.from("classes")
			.select(
				`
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
				`
			)
			.eq("id", id)
			.eq("is_deleted", false)
			.single();

		if (error) {
			console.error("Error fetching class by ID:", error);
			throw new Error("Failed to fetch class by ID");
		}

		return data;
	}

	async getClasses(
		model: ClassListingRequestModel
	): Promise<ListingModel<ClassModel>> {
		let query = this.supabase
			.from("classes")
			.select(
				`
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
				`,
				{ count: "exact" }
			)
			.eq("is_deleted", false);

		if (model.search) {
			query = query.ilike("name", `%${model.search}%`);
		}

		if (model.educator_id && model.educator_id.length > 0) {
			query = query.in("educator_id", model.educator_id);
		}

		if (model.institution_id && model.institution_id.length > 0) {
			query = query.in("institution_id", model.institution_id);
		}

		if (model.class_status && model.class_status.length > 0) {
			query = query.in("class_status", model.class_status);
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
			data: ClassModel[];
			count: number | null;
			error: any;
		};

		if (error) {
			console.error("Error fetching classes:", error);
			throw new Error("Failed to fetch classes");
		}

		const result: ListingModel<ClassModel> = {
			pageIndex: Math.floor(model.skip / model.take) + 1,
			data: data,
			totalCount: count || 0,
			take: model.take,
			totalPages: Math.ceil((count || 0) / model.take),
		};

		return result;
	}

	async getClassesWithEnrollments(
		model: ClassListingRequestModel
	): Promise<ListingModel<ClassModelWithEnrollments>> {
		let query = this.supabase
			.from("classes")
			.select(
				`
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
				class_status,
				class_enrollments (
					student_id
				),
				case_assignments (
					id
				)
				`,
				{ count: "exact" }
			)
			.eq("is_deleted", false);

		if (model.search) {
			query = query.ilike("name", `%${model.search}%`);
		}

		if (model.educator_id && model.educator_id.length > 0) {
			query = query.in("educator_id", model.educator_id);
		}

		if (model.institution_id && model.institution_id.length > 0) {
			query = query.in("institution_id", model.institution_id);
		}

		if (model.class_status && model.class_status.length > 0) {
			query = query.in("class_status", model.class_status);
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
			data: ClassModelWithEnrollments[];
			count: number | null;
			error: any;
		};

		if (error) {
			console.error("Error fetching classes:", error);
			throw new Error("Failed to fetch classes");
		}

		const result: ListingModel<ClassModelWithEnrollments> = {
			pageIndex: Math.floor(model.skip / model.take) + 1,
			data: data,
			totalCount: count || 0,
			take: model.take,
			totalPages: Math.ceil((count || 0) / model.take),
		};

		return result;
	}
}
