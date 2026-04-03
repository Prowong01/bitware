import {
	ClassEnrollmentModel,
	CreateClassEnrollmentModel,
} from "../models/class-enrollment-model";
import { createClient } from "../supabase/client";

export class ClassEnrollmentOperation {
	private supabase = createClient();

	async createClassEnrollment(
		model: CreateClassEnrollmentModel[]
	): Promise<string[]> {
		const { data, error } = await this.supabase
			.from("class_enrollments")
			.insert(model)
			.select("id");

		if (error) {
			console.error("Error creating class enrollment:", error);
			throw new Error("Failed to create class enrollment");
		}

		return data.map((item) => item.id);
	}

	async getClassEnrollmentById(
		id: string
	): Promise<ClassEnrollmentModel | null> {
		const { data, error } = (await this.supabase
			.from("class_enrollments")
			.select(
				`
				id,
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
				student:student_id!left (
					id,
					role,
					profile_institutions!left (institution_id),
					user_details
				),
				enrolled_at
				`
			)
			.eq("id", id)
			.eq("is_deleted", false)
			.single()) as { data: ClassEnrollmentModel; error: any };

		if (error) {
			console.error("Error fetching class enrollment:", error);
			return null;
		}

		return data;
	}

	async getClassEnrollmentsByStudentId(
		studentId: string
	): Promise<ClassEnrollmentModel[]> {
		const { data, error } = (await this.supabase
			.from("class_enrollments")
			.select(
				`
				id,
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
				student:student_id!left (
					id,
					role,
					profile_institutions!left (institution_id),
					user_details
				),
				enrolled_at
				`
			)
			.eq("student_id", studentId)
			.eq("is_deleted", false)) as { data: ClassEnrollmentModel[]; error: any };

		if (error) {
			console.error("Error fetching class enrollments:", error);
			return [];
		}

		return data;
	}

	async getClassEnrollmentsByClassId(
		classId: string
	): Promise<ClassEnrollmentModel[]> {
		const { data, error } = (await this.supabase
			.from("class_enrollments")
			.select(
				`
				id,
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
				student:student_id!left (
					id,
					role,
					profile_institutions!left (institution_id),
					user_details
				),
				enrolled_at
				`
			)
			.order("enrolled_at", { ascending: false })
			.eq("class_id", classId)
			.eq("is_deleted", false)) as { data: ClassEnrollmentModel[]; error: any };

		if (error) {
			console.error("Error fetching class enrollments:", error);
			return [];
		}

		return data;
	}
}
