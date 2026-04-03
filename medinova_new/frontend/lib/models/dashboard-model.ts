import { CaseAssignment } from "./case-assignment-model";

export interface StudentDashboardStats {
	total_assigned: number;
	completed: number;
	in_progress: number;
	overdue: number;
	average_score: number;
	total_study_time: number;
}

export interface DashboardMetrics {
	activeClasses: number;
	newStudentsThisWeek: number;
	totalStudents: number;
	casesAssigned: number;
	casesOverdue: number;
	averagePerformance: number | null;
	performanceChange: number | null;
}

export interface DashboardData {
	metrics: DashboardMetrics;
	assignments: CaseAssignment[];
}
