"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Clock,
	Play,
	FileBadge,
	Trophy,
	ChartLine,
	ListTodo,
	Loader2,
} from "lucide-react";
import StudentProtectedRoute from "@/components/auth/student-protected-route";
import { useUser } from "@/contexts/user-context";
import { SessionOperation } from "@/lib/operations/session-operation";
import { CaseAssignmentOperation } from "@/lib/operations/case-assignment-operation";
import {
	SessionListingRequestModel,
	SessionModel,
	CategoryProgress,
} from "@/lib/models/session-model";
import {
	StudentAssignedCase,
	StudentAssignedCaseListingRequestModel,
} from "@/lib/models/case-assignment-model";
import {
	SessionCompletionStatus,
	SortOrder,
	CaseAssignmentStatus,
} from "@/lib/models/enum";
import { StartCaseConfirmation } from "@/components/student/start-case-confirmation";
import { CreateSessionModel } from "@/lib/models/session-model";
import { getCategoryColor } from "@/lib/utils/ui-helper";

const MAX_SESSIONS_FETCH = 1000;

// Helper function to format category names from snake_case to Title Case
const formatCategoryName = (category: string): string => {
	return category
		.split("_")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
		.join(" ");
};

export default function DashboardOverview() {
	const { profile, loading: userLoading } = useUser();
	const router = useRouter();
	const [loading, setLoading] = useState(true);

	// Stats
	const [totalCompleted, setTotalCompleted] = useState(0);
	const [totalLearningTime, setTotalLearningTime] = useState(0);
	const [averageScore, setAverageScore] = useState(0);

	// Progress by category
	const [categoryProgress, setCategoryProgress] = useState<CategoryProgress[]>(
		[]
	);

	// Upcoming assignments
	const [upcomingAssignments, setUpcomingAssignments] = useState<
		StudentAssignedCase[]
	>([]);

	// Start case confirmation
	const [selectedCase, setSelectedCase] = useState<StudentAssignedCase | null>(
		null
	);
	const [showConfirmation, setShowConfirmation] = useState(false);

	const sessionOperation = useMemo(() => new SessionOperation(), []);
	const caseAssignmentOperation = useMemo(
		() => new CaseAssignmentOperation(),
		[]
	);

	useEffect(() => {
		const fetchDashboardData = async () => {
			if (!profile || userLoading) return;

			try {
				setLoading(true);

				// Fetch completed sessions
				const sessionModel: SessionListingRequestModel = {
					sortBy: "completed_at",
					sortOrder: SortOrder.DESC,
					search: null,
					case_difficulty: null,
					case_category: null,
					student_id: [profile.id],
					class_id: null,
					is_feedback_confirmed: null,
					completion_status: [SessionCompletionStatus.SUBMITTED],
					skip: 0,
					take: MAX_SESSIONS_FETCH,
				};

				// Fetch upcoming assignments (not started + in progress)
				const assignmentModel: StudentAssignedCaseListingRequestModel = {
					search: null,
					sortBy: "due_date",
					sortOrder: SortOrder.ASC,
					status: [
						CaseAssignmentStatus.NOT_STARTED,
						CaseAssignmentStatus.IN_PROGRESS,
					],
					skip: 0,
					take: 5,
				};

				const [sessionsResult, assignmentsResult] = await Promise.all([
					sessionOperation.getSessions(sessionModel),
					caseAssignmentOperation.getCaseAssignmentsByStudentId(
						profile.id,
						assignmentModel
					),
				]);

				const sessions = sessionsResult.data;

				// Filter to get the latest session per case
				const latestSessionsMap = new Map<string, SessionModel>();
				sessions.forEach((session) => {
					const caseId = session.case.id;
					const existing = latestSessionsMap.get(caseId);
					if (
						!existing ||
						new Date(session.completed_at!) > new Date(existing.completed_at!)
					) {
						latestSessionsMap.set(caseId, session);
					}
				});

				const latestSessions = Array.from(latestSessionsMap.values());

				// Calculate total completed
				setTotalCompleted(latestSessions.length);

				// Calculate total learning time (sum of all session durations in minutes, convert to hours)
				const totalMinutes = sessions.reduce(
					(acc, s) => acc + (s.duration || 0),
					0
				);
				setTotalLearningTime(Math.round((totalMinutes / 60) * 10) / 10);

				// Calculate average score
				const sessionsWithScores = latestSessions.filter(
					(s) =>
						s.score !== null && s.score !== undefined && s.is_feedback_confirmed
				);
				const avgScore =
					sessionsWithScores.length > 0
						? Math.round(
								sessionsWithScores.reduce((acc, s) => acc + (s.score || 0), 0) /
									sessionsWithScores.length
						  )
						: 0;
				setAverageScore(avgScore);

				// Group by category and calculate progress
				const categoryMap = new Map<string, { score: number; total: number }>();
				latestSessions.forEach((session) => {
					if (session.score === null || session.is_feedback_confirmed === false)
						return;

					const category = session.case.case_category || "other";
					const numericScore = Number(session.score);
					if (isNaN(numericScore)) return;
					const existing = categoryMap.get(category) || { score: 0, total: 0 };
					categoryMap.set(category, {
						score: existing.score + numericScore,
						total: existing.total + 1,
					});
				});

				const progressData: CategoryProgress[] = Array.from(
					categoryMap.entries()
				)
					.map(([category, data]) => ({
						category: formatCategoryName(category),
						totalScore: data.score,
						total: data.total,
						percentage: Math.round(data.score / data.total),
					}))
					.sort((a, b) => b.total - a.total);

				setCategoryProgress(progressData);

				// Set upcoming assignments (limit to 3 for dashboard)
				setUpcomingAssignments(assignmentsResult.data.slice(0, 3));
			} catch (err) {
				console.error("Error fetching dashboard data:", err);
			} finally {
				setLoading(false);
			}
		};

		fetchDashboardData();
	}, [profile?.id, userLoading, sessionOperation, caseAssignmentOperation]);

	const getScoreColor = (score: number) => {
		if (score >= 90) return "text-brand-green";
		if (score >= 75) return "text-brand-blue";
		if (score >= 50) return "text-brand-yellow";
		return "text-brand-red";
	};

	const handleStartCase = (case_: StudentAssignedCase) => {
		setSelectedCase(case_);
		setShowConfirmation(true);
	};

	const handleConfirmStart = async () => {
		if (!selectedCase || !profile) return;

		try {
			const model: CreateSessionModel = {
				case_id: selectedCase.id,
				student_id: profile.id,
				class_id: selectedCase.class_id,
				max_duration: selectedCase.max_duration,
				completion_status: SessionCompletionStatus.IN_PROGRESS,
				is_new: true,
			};
			const sessionId = await sessionOperation.createSession(model);

			setShowConfirmation(false);
			setSelectedCase(null);

			router.push(`/simulation/${selectedCase.id}?session=${sessionId}`);
		} catch (error) {
			console.error("Error starting case:", error);
			setShowConfirmation(false);
			setSelectedCase(null);
		}
	};

	const handleCancelStart = () => {
		setShowConfirmation(false);
		setSelectedCase(null);
	};

	const getDueBadge = (case_: StudentAssignedCase) => {
		if (case_.is_overdue) return <Badge variant="destructive">Overdue</Badge>;
		if (case_.days_until_due <= 1)
			return <Badge variant="destructive">Due Tomorrow</Badge>;
		if (case_.days_until_due <= 3)
			return (
				<Badge variant="secondary">Due in {case_.days_until_due} days</Badge>
			);
		return <Badge variant="outline">Due in {case_.days_until_due} days</Badge>;
	};

	const userName = profile?.user_details?.full_name || "Student";

	if (loading || userLoading) {
		return (
			<StudentProtectedRoute>
				<div className="p-6 flex items-center justify-center min-h-screen">
					<Loader2 className="h-8 w-8 animate-spin text-primary" />
				</div>
			</StudentProtectedRoute>
		);
	}

	return (
		<StudentProtectedRoute>
			<div className="p-6 space-y-6">
				<div>
					<h1 className="text-3xl font-bold">👋 Welcome back, {userName}!</h1>
					<p className="text-muted-foreground">
						Let&apos;s keep moving forward, your learning journey continues.
					</p>
				</div>

				{/* Stats Cards */}
				<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-semibold">
								Cases completed
							</CardTitle>
							<FileBadge className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							<div className="text-4xl font-black">{totalCompleted}</div>
							<p className="text-xs text-muted-background">
								Unique cases completed
							</p>
						</CardContent>
					</Card>

					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-semibold">
								Learning time
							</CardTitle>
							<Clock className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							<div className="text-4xl font-black">{totalLearningTime}</div>
							<p className="text-xs text-muted-background">
								Hours spent learning
							</p>
						</CardContent>
					</Card>

					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-semibold">
								Average score
							</CardTitle>
							<Trophy className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							<div
								className={`text-4xl font-black ${getScoreColor(averageScore)}`}
							>
								{averageScore}%
								{/*averageScore > 0 ? `${averageScore}%` : "N/A"*/}
							</div>
							<p className="text-xs text-muted-background">Across all cases</p>
						</CardContent>
					</Card>

					{/*<Card>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">
								Achievements
							</CardTitle>
							<Award className="h-4 w-4 text-muted-foreground" />
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">12</div>
							<p className="text-xs text-muted-foreground">Badges earned</p>
						</CardContent>
					</Card>*/}
				</div>

				<div className="grid gap-6 md:grid-cols-2">
					{/* Current Progress */}
					<Card className="bg-brand-slate-blue/5">
						<CardHeader>
							<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
								<ChartLine className="h-6 w-6" />
								Current progress
							</CardTitle>
							<CardDescription className="text-xs">
								Keep track of your performance across the UKMLA content map.
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							{categoryProgress.length > 0 ? (
								categoryProgress.map((cat) => (
									<div key={cat.category} className="space-y-2">
										<div className="flex justify-between text-sm">
											<span
												className={`text-sm rounded-xl px-2 py-1 border capitalize ${getCategoryColor(
													cat.category
												)}`}
											>
												{cat.category}
											</span>
											<span>{cat.percentage}%</span>
										</div>
										<Progress
											value={cat.percentage}
											className="bg-background"
										/>
									</div>
								))
							) : (
								<div className="text-center py-4 text-muted-foreground">
									You have not completed any cases yet
								</div>
							)}
							<div className="pt-2 flex justify-end">
								<Button variant="outline" size="sm" asChild>
									<Link href="/student/performance">View all progress</Link>
								</Button>
							</div>
						</CardContent>
					</Card>

					{/* Upcoming Assignments */}
					<Card className="bg-brand-slate-blue/5">
						<CardHeader>
							<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
								<ListTodo className="h-6 w-6" />
								Upcoming assignments
							</CardTitle>
							<CardDescription className="text-xs">
								Complete outstanding cases assigned by your educators.
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							{upcomingAssignments.length > 0 ? (
								upcomingAssignments.map((case_) => (
									<div
										key={`${case_.id}-${case_.assignment_id}`}
										className="flex items-center justify-between p-3 border rounded-lg bg-brand-slate-blue/5"
									>
										<div className="space-y-1">
											<p className="text-lg font-light">
												<span className="font-bold">
													{case_.patient_data.name}
												</span>
												,&nbsp;{case_.patient_data.age}
											</p>
											<p className="text-xs text-muted-foreground">
												{case_.class_name} • {case_.instructor_name}
											</p>
										</div>
										<div className="text-right space-y-1 w-[140px]">
											{getDueBadge(case_)}
											<Button
												size="sm"
												className="w-full"
												disabled={!case_.can_start}
												onClick={() => handleStartCase(case_)}
											>
												<Play className="h-3 w-3 mr-1" />
												Start case
											</Button>
										</div>
									</div>
								))
							) : (
								<div className="text-center py-4 text-muted-foreground">
									You have no upcoming assignments
								</div>
							)}
							<div className="pt-2 flex justify-end">
								<Button variant="outline" size="sm" asChild>
									<Link href="/student/assigned-cases">
										View all assigned cases
									</Link>
								</Button>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Recent Activity
				<Card>
					<CardHeader>
						<CardTitle>Recent Activity</CardTitle>
						<CardDescription>
							Your latest case completions and achievements
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							<div className="flex items-center gap-4">
								<div className="w-2 h-2 bg-green-500 rounded-full"></div>
								<div className="flex-1">
									<p className="font-medium">
										Completed &quot;Hypertensive Crisis&quot; case
									</p>
									<p className="text-sm text-muted-foreground">
										Score: 92% • 2 hours ago
									</p>
								</div>
								<Badge variant="secondary">Excellent</Badge>
							</div>

							<div className="flex items-center gap-4">
								<div className="w-2 h-2 bg-blue-500 rounded-full"></div>
								<div className="flex-1">
									<p className="font-medium">
										Earned &quot;Diagnostic Expert&quot; badge
									</p>
									<p className="text-sm text-muted-foreground">
										Cardiology specialization • Yesterday
									</p>
								</div>
								<Award className="h-4 w-4 text-yellow-500" />
							</div>

							<div className="flex items-center gap-4">
								<div className="w-2 h-2 bg-orange-500 rounded-full"></div>
								<div className="flex-1">
									<p className="font-medium">
										Started &quot;Chest Pain Evaluation&quot; case
									</p>
									<p className="text-sm text-muted-foreground">
										In progress • 2 days ago
									</p>
								</div>
								<Badge variant="outline">In Progress</Badge>
							</div>
						</div>
					</CardContent>
				</Card>*/}

				{/* Start Case Confirmation Dialog */}
				{selectedCase && (
					<StartCaseConfirmation
						isOpen={showConfirmation}
						onClose={handleCancelStart}
						onConfirm={handleConfirmStart}
						case_data={selectedCase}
					/>
				)}
			</div>
		</StudentProtectedRoute>
	);
}
