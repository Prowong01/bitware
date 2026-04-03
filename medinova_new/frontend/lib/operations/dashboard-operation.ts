import { DashboardCaseAssignment } from "../models/case-assignment-model";
import { DashboardMetrics } from "../models/dashboard-model";
import { CaseAssignmentStatus, ClassStatus } from "../models/enum";
import { createClient } from "../supabase/client";

export class DashboardOperation {
	private supabase = createClient();

	async getActiveClassesCount(educatorId: string): Promise<number> {
		const { data, error } = await this.supabase
			.from("classes")
			.select("id", { count: "exact" })
			.eq("educator_id", educatorId)
			.eq("class_status", ClassStatus.ACTIVE);

		if (error) {
			console.error("Error fetching active classes count:", error);
			throw new Error("Failed to fetch active classes count");
		}

		return data?.length || 0;
	}

	async getNewStudentsThisWeek(educatorId: string): Promise<number> {
		const oneWeekAgo = new Date();
		oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

		const { data, error } = await this.supabase
			.from("class_enrollments")
			.select(
				`
        id,
        classes!inner (
          educator_id
        )
      `
			)
			.eq("classes.educator_id", educatorId)
			.gte("enrolled_at", oneWeekAgo.toISOString());

		if (error) {
			console.error("Error fetching new students this week:", error);
			throw new Error("Failed to fetch new students count");
		}

		return data?.length || 0;
	}

	async getTotalStudentsCount(educatorId: string): Promise<number> {
		const { data, error } = await this.supabase
			.from("class_enrollments")
			.select(
				`
        student_id,
        classes!inner (
          educator_id
        )
      `
			)
			.eq("classes.educator_id", educatorId);

		if (error) {
			console.error("Error fetching total students count:", error);
			throw new Error("Failed to fetch total students count");
		}

		// Count unique students
		const uniqueStudents = new Set(
			data?.map((enrollment) => enrollment.student_id)
		);
		return uniqueStudents.size;
	}

	async getCasesAssignedCount(educatorId: string): Promise<number> {
		const { data, error } = await this.supabase
			.from("case_assignments")
			.select(
				`
        id,
        classes!inner (
          educator_id
        )
      `
			)
			.eq("classes.educator_id", educatorId);

		if (error) {
			console.error("Error fetching cases assigned count:", error);
			throw new Error("Failed to fetch cases assigned count");
		}

		return data?.length || 0;
	}

	async getCasesOverdueCount(educatorId: string): Promise<number> {
		const now = new Date().toISOString();

		const { data, error } = await this.supabase
			.from("case_assignments")
			.select(
				`
        id,
        classes!inner (
          educator_id
        )
      `
			)
			.eq("classes.educator_id", educatorId)
			.lt("due_date", now);

		if (error) {
			console.error("Error fetching overdue cases count:", error);
			throw new Error("Failed to fetch overdue cases count");
		}

		return data?.length || 0;
	}

	async getAveragePerformance(educatorId: string): Promise<number | null> {
		const { data, error } = await this.supabase
			.from("sessions")
			.select(
				`
        score,
        cases!inner (
          case_assignments!inner (
            classes!inner (
              educator_id
            )
          )
        )
      `
			)
			.eq("cases.case_assignments.classes.educator_id", educatorId)
			.not("score", "is", null);

		if (error) {
			console.error("Error fetching average performance:", error);
			throw new Error("Failed to fetch average performance");
		}

		if (!data || data.length === 0) {
			return null;
		}

		const totalScore = data.reduce(
			(sum, session) => sum + (session.score || 0),
			0
		);
		return Math.round(totalScore / data.length);
	}

	async getPreviousMonthAveragePerformance(
		educatorId: string
	): Promise<number | null> {
		const now = new Date();
		const oneMonthAgo = new Date(
			now.getFullYear(),
			now.getMonth() - 1,
			now.getDate()
		);
		const twoMonthsAgo = new Date(
			now.getFullYear(),
			now.getMonth() - 2,
			now.getDate()
		);

		const { data, error } = await this.supabase
			.from("sessions")
			.select(
				`
        score,
        cases!inner (
          case_assignments!inner (
            classes!inner (
              educator_id
            )
          )
        )
      `
			)
			.eq("cases.case_assignments.classes.educator_id", educatorId)
			.not("score", "is", null)
			.gte("completed_at", twoMonthsAgo.toISOString())
			.lt("completed_at", oneMonthAgo.toISOString());

		if (error) {
			console.error(
				"Error fetching previous month average performance:",
				error
			);
			throw new Error("Failed to fetch previous month average performance");
		}

		if (!data || data.length === 0) {
			return null;
		}

		const totalScore = data.reduce(
			(sum, session) => sum + (session.score || 0),
			0
		);
		return Math.round(totalScore / data.length);
	}

	async getCaseAssignments(
		educatorId: string
	): Promise<DashboardCaseAssignment[]> {
		const { data, error } = await this.supabase
			.from("case_assignments")
			.select(
				`
        id,
        due_date,
        created_at,
        cases!inner (
          case_name
        ),
        classes!inner (
          name,
          educator_id
        )
      `
			)
			.eq("classes.educator_id", educatorId)
			.order("due_date", { ascending: false })
			.limit(10);

		if (error) {
			console.error("Error fetching case assignments:", error);
			throw new Error("Failed to fetch case assignments");
		}

		return data?.map((assignment) => ({
			id: assignment.id,
			case_name: (assignment.cases as any)[0].case_name,
			class_name: (assignment.classes as any)[0].name,
			due_date: assignment.due_date,
			created_at: assignment.created_at,
			status: this.calculateAssignmentStatus(assignment.due_date),
		}));
	}

	private calculateAssignmentStatus(dueDate: string): CaseAssignmentStatus {
		const now = new Date();
		const due = new Date(dueDate);

		if (due < now) {
			return CaseAssignmentStatus.OVERDUE;
		}

		// For now, we'll mark all non-overdue assignments as "In Progress"
		// In the future, we could check completion status from sessions
		return CaseAssignmentStatus.IN_PROGRESS;
	}

	async getDashboardMetrics(educatorId: string): Promise<DashboardMetrics> {
		try {
			const [
				activeClasses,
				newStudentsThisWeek,
				totalStudents,
				casesAssigned,
				casesOverdue,
				averagePerformance,
				previousMonthAverage,
			] = await Promise.all([
				this.getActiveClassesCount(educatorId),
				this.getNewStudentsThisWeek(educatorId),
				this.getTotalStudentsCount(educatorId),
				this.getCasesAssignedCount(educatorId),
				this.getCasesOverdueCount(educatorId),
				this.getAveragePerformance(educatorId),
				this.getPreviousMonthAveragePerformance(educatorId),
			]);

			const performanceChange =
				averagePerformance !== null && previousMonthAverage !== null
					? Math.round(
							((averagePerformance - previousMonthAverage) /
								previousMonthAverage) *
								100
					  )
					: null;

			return {
				activeClasses,
				newStudentsThisWeek,
				totalStudents,
				casesAssigned,
				casesOverdue,
				averagePerformance,
				performanceChange,
			};
		} catch (error) {
			console.error("Error fetching dashboard metrics:", error);
			throw new Error("Failed to fetch dashboard metrics");
		}
	}
}
