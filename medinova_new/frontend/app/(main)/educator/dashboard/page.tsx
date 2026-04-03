"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, BookOpen, BarChart3, User, ChartLine } from "lucide-react";
import { useUser } from "@/contexts/user-context";
import AssignedCases from "@/components/educator/assigned-cases";
import { DashboardMetrics } from "@/lib/models/dashboard-model";
import {
	StudentAssignedCase,
	StudentAssignedCaseListingRequestModel,
} from "@/lib/models/case-assignment-model";
import { DashboardOperation } from "@/lib/operations/dashboard-operation";
import { CaseAssignmentOperation } from "@/lib/operations/case-assignment-operation";
import { SortOrder } from "@/lib/models/enum";
import EducatorProtectedRoute from "@/components/auth/educator-protected-route";

export default function DashboardOverview() {
	const { user, loading: userLoading, profile } = useUser();
	const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
	const [assignments, setAssignments] = useState<StudentAssignedCase[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const dashboardOperation = new DashboardOperation();
	const caseAssignmentOperation = new CaseAssignmentOperation();

	useEffect(() => {
		if (!userLoading && user) {
			fetchDashboardData();
		} else if (!userLoading && !user) {
			setLoading(false);
			setError("User not authenticated");
		}
	}, [user, userLoading]);

	const fetchDashboardData = async () => {
		try {
			setLoading(true);
			setError(null);

			if (!user) {
				throw new Error("User not authenticated");
			}

			const model: StudentAssignedCaseListingRequestModel = {
				search: null,
				sortOrder: SortOrder.DESC,
				sortBy: "due_date",
				status: null,
				skip: null,
				take: null,
			};

			const [dashboardMetrics, caseAssignments] = await Promise.all([
				dashboardOperation.getDashboardMetrics(profile.id),
				caseAssignmentOperation.getCaseAssignmentsByEducatorId(
					profile.id,
					model
				),
			]);

			setMetrics(dashboardMetrics);
			setAssignments(caseAssignments.data || []);
		} catch (err) {
			console.error("Error fetching dashboard data:", err);
			setError(
				err instanceof Error ? err.message : "Failed to fetch dashboard data"
			);
		} finally {
			setLoading(false);
		}
	};

	const formatPerformanceChange = (change: number | null) => {
		if (change === null) return "No previous data to compare";
		if (change > 0) return `+${change}% from last month`;
		if (change < 0) return `${change}% from last month`;
		return "No change from last month";
	};

	const getScoreColor = (score: number) => {
		if (score >= 90) return "text-brand-green";
		if (score >= 75) return "text-brand-blue";
		if (score >= 50) return "text-brand-yellow";
		return "text-brand-red";
	};

	const MetricCard = ({
		title,
		value,
		subtitle,
		icon: Icon,
		loading: cardLoading = false,
	}: {
		title: string;
		value: string | number;
		subtitle: string;
		icon: React.ComponentType<{ className?: string }>;
		loading?: boolean;
	}) => (
		<Card className="bg-brand-slate-blue text-background">
			<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
				<CardTitle className="text-sm font-semibold">{title}</CardTitle>
				<Icon className="h-6 w-6 text-muted-background" />
			</CardHeader>
			<CardContent>
				{cardLoading ? (
					<>
						<Skeleton className="h-8 w-16 mb-2" />
						<Skeleton className="h-4 w-24" />
					</>
				) : (
					<>
						<div className="text-3xl font-black ">{value}</div>
						<p className="text-xs text-muted-background">{subtitle}</p>
					</>
				)}
			</CardContent>
		</Card>
	);

	if (loading || userLoading) {
		return (
			<EducatorProtectedRoute>
				<div className="space-y-6 p-6">
					<header>
						<h1 className="text-2xl font-bold">👋 Welcome back</h1>
						<p className="text-muted-foreground">
							Create quality content for your learners, review their performance
							and track their progress.
						</p>
					</header>
					<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
						<MetricCard
							title="Active classes"
							value="0"
							subtitle="Loading..."
							icon={Users}
							loading={true}
						/>
						<MetricCard
							title="Total students"
							value="0"
							subtitle="Loading..."
							icon={User}
							loading={true}
						/>
						<MetricCard
							title="Cases assigned"
							value="0"
							subtitle="Loading..."
							icon={BookOpen}
							loading={true}
						/>
						<MetricCard
							title="Average performance"
							value="0%"
							subtitle="Loading..."
							icon={ChartLine}
							loading={true}
						/>
					</div>
					<AssignedCases assignments={[]} loading={true} />
				</div>
			</EducatorProtectedRoute>
		);
	}

	if (error) {
		return (
			<EducatorProtectedRoute>
				<div className="space-y-6 p-6">
					<header>
						<h1 className="text-2xl font-bold">👋 Welcome back</h1>
						<p className="text-muted-foreground">
							Create quality content for your learners, review their performance
							and track their progress.
						</p>
					</header>
					<Card>
						<CardContent className="pt-6">
							<p className="text-destructive mb-4">{error}</p>
							<button
								onClick={fetchDashboardData}
								className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
							>
								Try Again
							</button>
						</CardContent>
					</Card>
				</div>
			</EducatorProtectedRoute>
		);
	}

	return (
		<EducatorProtectedRoute>
			<div className="space-y-6 p-6">
				<header>
					<h1 className="text-2xl font-bold">
						👋 Welcome back, {profile?.user_details?.full_name}
					</h1>
					<p className="text-muted-foreground">
						Create quality content for your learners, review their performance
						and track their progress.
					</p>
				</header>
				<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
					<MetricCard
						title="Active classes"
						value={metrics?.activeClasses || 0}
						subtitle={`${metrics?.newStudentsThisWeek || 0
							} new students this week`}
						icon={Users}
					/>
					<MetricCard
						title="Total students"
						value={metrics?.totalStudents || 0}
						subtitle="Enrolled across all classes"
						icon={User}
					/>
					<MetricCard
						title="Cases assigned"
						value={metrics?.casesAssigned || 0}
						subtitle={`${metrics?.casesOverdue || 0} case${metrics?.casesOverdue === 1 ? "" : "s"
							} overdue`}
						icon={BookOpen}
					/>

					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-semibold">Average performance</CardTitle>
							<ChartLine className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							{loading ? (
								<>
									<Skeleton className="h-8 w-16 mb-2" />
									<Skeleton className="h-4 w-24" />
								</>
							) : (
								<>
									<div className={`text-4xl font-black ${getScoreColor(metrics.averagePerformance)}`}>{metrics.averagePerformance}%</div>
									<p className="text-xs text-muted-background">{formatPerformanceChange(
										metrics?.performanceChange || null
									)}</p>
								</>
							)}
						</CardContent>
					</Card>

				</div>
				<AssignedCases assignments={assignments} loading={false} error={null} />
			</div>
		</EducatorProtectedRoute>
	);
}
