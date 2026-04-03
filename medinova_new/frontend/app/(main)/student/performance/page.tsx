"use client";

import { useState, useEffect, useMemo } from "react";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, BarChart3, Target, Clock, ChartLine, ChartBarStacked } from "lucide-react";
import StudentProtectedRoute from "@/components/auth/student-protected-route";
import { useUser } from "@/contexts/user-context";
import { SessionOperation } from "@/lib/operations/session-operation";
import {
	SessionListingRequestModel,
	SessionModel,
	CategoryProgress,
	DomainScore,
	Feedback,
} from "@/lib/models/session-model";
import { SessionCompletionStatus, SortOrder } from "@/lib/models/enum";
import { formatCategory, getCategoryColor } from "@/lib/utils/ui-helper";

const MAX_SESSIONS_FETCH = 1000;

// Helper function to format category names from snake_case to Title Case
const formatCategoryName = (category: string): string => {
	return category
		.split("_")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
		.join(" ");
};

// Helper function to format duration
const formatDuration = (minutes: number): string => {
	const hours = Math.floor(minutes / 60);
	const mins = Math.round(minutes % 60);
	return `${hours}h ${mins}m`;
};

export default function PerformanceAnalytics() {
	const { profile, loading: userLoading } = useUser();
	const [loading, setLoading] = useState(true);
	const [totalSessions, setTotalSessions] = useState(0);
	const [averageScore, setAverageScore] = useState(0);
	const [averageTime, setAverageTime] = useState(0);
	const [categoryProgress, setCategoryProgress] = useState<CategoryProgress[]>(
		[]
	);
	const [domainScores, setDomainScores] = useState<DomainScore[]>([]);

	const sessionOperation = useMemo(() => new SessionOperation(), []);

	useEffect(() => {
		const fetchPerformanceData = async () => {
			if (!profile || userLoading) return;

			try {
				setLoading(true);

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

				const sessionsResult = await sessionOperation.getSessions(sessionModel);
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

				// Calculate total sessions
				setTotalSessions(latestSessions.length);

				// Calculate average score (only from sessions with scores and feedback confirmed)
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

				// Calculate average time (duration is in minutes)
				const sessionsWithDuration = latestSessions.filter(
					(s) => s.duration !== null && s.duration !== undefined
				);
				const avgTime =
					sessionsWithDuration.length > 0
						? sessionsWithDuration.reduce(
							(acc, s) => acc + (s.duration || 0),
							0
						) / sessionsWithDuration.length
						: 0;
				setAverageTime(avgTime);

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

				// Calculate domain assessment scores from feedback
				const domainMap = new Map<string, { score: number; count: number }>();

				const addDomainScore = (domain: string, score: number | string | undefined) => {
					if (score === undefined || score === null) return;
					const numericScore = Number(score);
					if (isNaN(numericScore)) return;
					const existing = domainMap.get(domain) || { score: 0, count: 0 };
					domainMap.set(domain, {
						score: existing.score + numericScore,
						count: existing.count + 1,
					});
				};

				latestSessions.forEach((session) => {
					if (!session.feedback || !session.is_feedback_confirmed) return;

					const feedback: Feedback = session.feedback;

					// Communication skills
					if (feedback.communication_skills) {
						addDomainScore(
							"Communication: Clarity",
							feedback.communication_skills.clarity?.score
						);
						addDomainScore(
							"Communication: Empathy",
							feedback.communication_skills.empathy?.score
						);
						addDomainScore(
							"Communication: Jargon",
							feedback.communication_skills.jargon?.score
						);
					}

					// Other domains
					addDomainScore("Clinical Skills", feedback.clinical_skills?.score);
					addDomainScore("Investigations", feedback.investigations?.score);
					addDomainScore("Documentation", feedback.documentation?.score);
				});

				const domainData: DomainScore[] = Array.from(domainMap.entries())
					.map(([domain, data]) => ({
						domain,
						totalScore: data.score,
						count: data.count,
						percentage: data.count > 0 ? Math.round(data.score / data.count) : 0,
					}))
					.sort((a, b) => {
						// Sort by domain name in a specific order
						const order = [
							"Communication: Clarity",
							"Communication: Empathy",
							"Communication: Jargon",
							"Clinical Skills",
							"Investigations",
							"Documentation",
						];
						return order.indexOf(a.domain) - order.indexOf(b.domain);
					});

				setDomainScores(domainData);
			} catch (err) {
				console.error("Error fetching performance data:", err);
			} finally {
				setLoading(false);
			}
		};

		fetchPerformanceData();
	}, [profile?.id, userLoading, sessionOperation]);

	const getScoreColor = (score: number) => {
		if (score >= 90) return "text-brand-green";
		if (score >= 75) return "text-brand-blue";
		if (score >= 50) return "text-brand-yellow";
		return "text-brand-red";
	};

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
					<h1 className="text-3xl font-bold">Performance analytics</h1>
					<p className="text-muted-foreground">
						Track your learning progress and identify areas for improvement
					</p>
				</div>

				{/* Key Metrics */}
				<div className="grid gap-4 md:grid-cols-3">
					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-semibold">
								Total sessions
							</CardTitle>
							<BarChart3 className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							<div className="text-4xl font-black">{totalSessions}</div>
							<p className="text-xs text-muted-background">Sessions completed</p>
						</CardContent>
					</Card>

					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">
								Average score
							</CardTitle>
							<Target className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							<div className={`text-4xl font-black ${getScoreColor(averageScore)}`}>
								{averageScore}%
								{/*averageScore > 0 ? `${averageScore}%` : "N/A"*/}
							</div>
							<p className="text-xs text-muted-background">
								Across all sessions
							</p>
						</CardContent>
					</Card>

					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium">
								Average time
							</CardTitle>
							<Clock className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							<div className="text-4xl font-black">
								{formatDuration(averageTime)}
								{/*averageTime > 0 ? formatDuration(averageTime) : "N/A"*/}
							</div>
							<p className="text-xs text-muted-background">Per session</p>
						</CardContent>
					</Card>
				</div>

				<div className="grid gap-6 md:grid-cols-2">
					{/* Current Progress */}
					<Card className="bg-brand-slate-blue/5">
						<CardHeader>
							<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold"><ChartLine className="h-6 w-6" />Current progress</CardTitle>
							<CardDescription className="text-xs">Average score for specialty categories</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							{categoryProgress.length > 0 ? (
								categoryProgress.map((category) => (
									<div key={category.category} className="space-y-2">
										<div className="flex justify-between items-center">
											<span className={`${getCategoryColor(
												category.category
											)} rounded-xl border w-fit px-2 text-sm`}>{formatCategory(category.category)}</span>
											<span className="text-sm text-muted-foreground">
												{category.percentage}%
											</span>
										</div>
										<Progress
											value={category.percentage}
											className="h-2 bg-muted bg-background"
										/>
									</div>
								))
							) : (
								<div className="text-center py-8 text-muted-foreground">
									No completed cases yet
								</div>
							)}
						</CardContent>
					</Card>

					{/* Domain Assessment */}
					<Card className="bg-brand-slate-blue/5">
						<CardHeader>
							<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold"><ChartBarStacked className="h-6 w-6" />Domain assessment</CardTitle>
							<CardDescription className="text-xs">Average score for learning domains</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							{domainScores.length > 0 ? (
								domainScores.map((domain) => (
									<div key={domain.domain} className="space-y-2">
										<div className="flex justify-between items-center">
											<span className="text-sm">{domain.domain}</span>
											<span className="text-sm text-muted-foreground">
												{domain.percentage}%
											</span>
										</div>
										<Progress
											value={domain.percentage}
											className="h-2 bg-muted bg-background"
										/>
									</div>
								))
							) : (
								<div className="text-center py-8 text-muted-foreground">
									No feedback data available
								</div>
							)}
						</CardContent>
					</Card>
				</div>
			</div>
		</StudentProtectedRoute>
	);
}
