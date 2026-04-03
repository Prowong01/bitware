"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
	Bar,
	BarChart,
	CartesianGrid,
	XAxis,
	YAxis,
	ResponsiveContainer,
	LabelList,
} from "recharts";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import EducatorProtectedRoute from "@/components/auth/educator-protected-route";
import { useUser } from "@/contexts/user-context";
import {
	AnalyticsData,
	DomainPerformance,
	PerformanceDistribution,
} from "@/lib/models/analytics-model";
import { ClassListingRequestModel, ClassModel } from "@/lib/models/class-model";
import { SessionCompletionStatus, SortOrder } from "@/lib/models/enum";
import {
	DomainScore,
	Feedback,
	SessionListingRequestModel,
	SessionModel,
} from "@/lib/models/session-model";
import { ClassOperation } from "@/lib/operations/class-operation";
import { SessionOperation } from "@/lib/operations/session-operation";
import { ClassEnrollmentOperation } from "@/lib/operations/class-enrollment-operation";
import {
	ChartBar,
	ChartColumn,
	CircleCheckBig,
	Files,
	ListTodo,
	Trophy,
} from "lucide-react";

const CHART_COLORS = [
	"hsl(var(--chart-1))",
	"hsl(var(--chart-2))",
	"hsl(var(--chart-3))",
	"hsl(var(--chart-4))",
	"hsl(var(--chart-5))",
	"hsl(var(--chart-1))",
];

const formatCategoryName = (category: string): string => {
	return category
		.split("_")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
		.join(" ");
};

const SESSIONS_PER_PAGE = 5;

export default function StudentAnalytics() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [classes, setClasses] = useState<ClassModel[]>([]);
	const [selectedClassId, setSelectedClassId] = useState<string>("all");
	const [currentPage, setCurrentPage] = useState(1);
	const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
		averageScore: 0,
		sessionsAnalyzed: 0,
		totalStudents: 0,
		completionRate: 0,
		completedSessions: [],
		performanceDistribution: [],
		domainPerformance: [],
	});
	const { profile, loading: userLoading } = useUser();
	const router = useRouter();

	const classOperation = new ClassOperation();
	const sessionOperation = new SessionOperation();
	const classEnrollmentOperation = new ClassEnrollmentOperation();

	const fetchClasses = async () => {
		if (!profile) return;

		const classModel: ClassListingRequestModel = {
			sortBy: "created_at",
			sortOrder: SortOrder.DESC,
			class_status: null,
			institution_id: null,
			educator_id: [profile.id],
			search: null,
			skip: null,
			take: null,
		};

		const result = await classOperation.getClasses(classModel);
		setClasses(result.data);
		return result.data;
	};

	const calculatePerformanceDistribution = (
		sessions: SessionModel[]
	): PerformanceDistribution[] => {
		const ranges = [
			{ range: "<60%", min: 0, max: 60, fill: "hsl(var(--chart-5))" },
			{ range: "60-70%", min: 60, max: 70, fill: "hsl(var(--chart-4))" },
			{ range: "70-80%", min: 70, max: 80, fill: "hsl(var(--chart-3))" },
			{ range: "80-90%", min: 80, max: 90, fill: "hsl(var(--chart-2))" },
			{ range: ">90%", min: 90, max: 101, fill: "hsl(var(--chart-1))" },
		];

		return ranges.map((r) => ({
			range: r.range,
			sessions: sessions.filter(
				(s) => s.score !== null && s.score >= r.min && s.score < r.max
			).length,
			fill: r.fill,
		}));
	};

	// const calculateCategoryPerformance = (
	// 	sessions: SessionModel[]
	// ): CategoryPerformance[] => {
	// 	const categoryMap = new Map<string, { total: number; count: number }>();

	// 	sessions.forEach((session) => {
	// 		const category = session.case?.case_category;
	// 		if (category && session.score !== null) {
	// 			const existing = categoryMap.get(category) || { total: 0, count: 0 };
	// 			categoryMap.set(category, {
	// 				total: existing.total + session.score,
	// 				count: existing.count + 1,
	// 			});
	// 		}
	// 	});

	// 	const result: CategoryPerformance[] = [];
	// 	let colorIndex = 0;
	// 	categoryMap.forEach((value, key) => {
	// 		result.push({
	// 			category: formatCategoryName(key),
	// 			averageScore: Math.round(value.total / value.count),
	// 			fill: CHART_COLORS[colorIndex % CHART_COLORS.length],
	// 		});
	// 		colorIndex++;
	// 	});

	// 	return result.sort((a, b) => b.averageScore - a.averageScore);
	// };

	const calculateDomainPerformance = (
		sessions: SessionModel[]
	): DomainPerformance[] => {
		const domainMap = new Map<string, { score: number; count: number }>();

		const addDomainScore = (
			domain: string,
			score: number | string | undefined
		) => {
			if (score === undefined || score === null) return;
			const numericScore = Number(score);
			if (isNaN(numericScore)) return;
			const existing = domainMap.get(domain) || { score: 0, count: 0 };
			domainMap.set(domain, {
				score: existing.score + numericScore,
				count: existing.count + 1,
			});
		};

		sessions.forEach((session) => {
			if (!session.feedback || !session.is_feedback_confirmed) return;

			const feedback: Feedback = session.feedback;

			if (!feedback) return;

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

		return domainData.map((d, index) => ({
			domain: d.domain,
			averageScore: d.percentage,
			fill: CHART_COLORS[index % CHART_COLORS.length],
		}));
	};

	const fetchAnalytics = async (classIds: string[]) => {
		if (classIds.length === 0) {
			setAnalyticsData({
				averageScore: 0,
				sessionsAnalyzed: 0,
				totalStudents: 0,
				completionRate: 0,
				completedSessions: [],
				performanceDistribution: [],
				domainPerformance: [],
			});
			return;
		}

		// Fetch completed sessions
		const sessionModel: SessionListingRequestModel = {
			sortBy: "completed_at",
			sortOrder: SortOrder.DESC,
			search: null,
			case_difficulty: null,
			case_category: null,
			student_id: null,
			class_id: classIds,
			is_feedback_confirmed: null,
			completion_status: [SessionCompletionStatus.SUBMITTED],
			skip: null,
			take: null,
		};

		const sessionResult = await sessionOperation.getSessions(sessionModel);
		const completedSessions = sessionResult.data;

		// Calculate average score
		const sessionsWithScore = completedSessions.filter(
			(s) => s.score !== null && s.score !== undefined
		);
		const averageScore =
			sessionsWithScore.length > 0
				? sessionsWithScore.reduce((acc, s) => acc + (s.score || 0), 0) /
				  sessionsWithScore.length
				: 0;

		// Get unique students from sessions
		const uniqueStudentIds = new Set(
			completedSessions.map((s) => s.student?.id).filter(Boolean)
		);

		// Get total students enrolled in the selected classes
		let totalStudents = 0;
		for (const classId of classIds) {
			const enrollments =
				await classEnrollmentOperation.getClassEnrollmentsByClassId(classId);
			totalStudents += enrollments.length;
		}

		// Calculate completion rate (unique students who completed / total students)
		const completionRate =
			totalStudents > 0 ? (uniqueStudentIds.size / totalStudents) * 100 : 0;

		// Calculate chart data
		const performanceDistribution =
			calculatePerformanceDistribution(completedSessions);
		const domainPerformance = calculateDomainPerformance(completedSessions);

		setAnalyticsData({
			averageScore: Math.round(averageScore),
			sessionsAnalyzed: completedSessions.length,
			totalStudents,
			completionRate: Math.round(completionRate),
			completedSessions,
			performanceDistribution,
			domainPerformance,
		});
	};

	const loadData = async () => {
		try {
			setLoading(true);
			const classData = await fetchClasses();

			if (classData && classData.length > 0) {
				const classIds = classData.map((c) => c.id);
				await fetchAnalytics(classIds);
			}

			setError(null);
		} catch (err) {
			console.error("Error loading analytics:", err);
			setError(err instanceof Error ? err.message : "Failed to load analytics");
		} finally {
			setLoading(false);
		}
	};

	const handleClassChange = async (value: string) => {
		setSelectedClassId(value);
		setCurrentPage(1);
		setLoading(true);

		try {
			const classIds = value === "all" ? classes.map((c) => c.id) : [value];
			await fetchAnalytics(classIds);
		} catch (err) {
			console.error("Error fetching analytics:", err);
		} finally {
			setLoading(false);
		}
	};

	const handleViewSession = (sessionId: string) => {
		router.push(`/educator/session-review/${sessionId}`);
	};

	// Pagination calculations
	const totalPages = Math.ceil(
		analyticsData.completedSessions.length / SESSIONS_PER_PAGE
	);
	const paginatedSessions = analyticsData.completedSessions.slice(
		(currentPage - 1) * SESSIONS_PER_PAGE,
		currentPage * SESSIONS_PER_PAGE
	);

	const formatDate = (dateString: string | null) => {
		if (!dateString) return "-";
		const date = new Date(dateString);
		return date.toLocaleDateString("en-GB", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
		});
	};

	useEffect(() => {
		if (profile && !userLoading) {
			loadData();
		}
	}, [profile]);

	const getScoreColor = (score: number) => {
		if (score >= 90) return "text-brand-green";
		if (score >= 75) return "text-brand-blue";
		if (score >= 50) return "text-brand-yellow";
		return "text-brand-red";
	};

	if (loading || userLoading) {
		return (
			<EducatorProtectedRoute>
				<div className="space-y-6 p-6">
					<header>
						<Skeleton className="h-8 w-64 mb-2" />
						<Skeleton className="h-4 w-96" />
					</header>
					<Skeleton className="h-10 w-40" />
					<div className="grid gap-6 md:grid-cols-3">
						{[...Array(3)].map((_, i) => (
							<Card key={i}>
								<CardContent className="pt-6">
									<Skeleton className="h-4 w-24 mb-4" />
									<Skeleton className="h-8 w-16 mb-2" />
									<Skeleton className="h-3 w-32" />
								</CardContent>
							</Card>
						))}
					</div>
					<div className="grid gap-6 md:grid-cols-2">
						<Card>
							<CardHeader>
								<Skeleton className="h-6 w-48" />
								<Skeleton className="h-4 w-64" />
							</CardHeader>
							<CardContent>
								<Skeleton className="h-[300px] w-full" />
							</CardContent>
						</Card>
						<Card>
							<CardHeader>
								<Skeleton className="h-6 w-48" />
								<Skeleton className="h-4 w-64" />
							</CardHeader>
							<CardContent>
								<Skeleton className="h-[300px] w-full" />
							</CardContent>
						</Card>
					</div>
					<Card>
						<CardHeader>
							<Skeleton className="h-6 w-24" />
							<Skeleton className="h-4 w-48" />
						</CardHeader>
						<CardContent>
							<Skeleton className="h-64 w-full" />
						</CardContent>
					</Card>
				</div>
			</EducatorProtectedRoute>
		);
	}

	if (error) {
		return (
			<EducatorProtectedRoute>
				<div className="space-y-6 p-6">
					<header>
						<h1 className="text-3xl font-bold tracking-tight">
							Performance Analytics
						</h1>
						<p className="text-muted-foreground">
							Gain insights into student performance across your classes.
						</p>
					</header>
					<Card>
						<CardHeader>
							<CardTitle>Error Loading Analytics</CardTitle>
						</CardHeader>
						<CardContent>
							<p className="text-destructive mb-4">{error}</p>
							<Button onClick={loadData}>Try Again</Button>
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
					<h1 className="text-2xl font-bold tracking-tight">
						Performance analytics
					</h1>
					<p className="text-muted-foreground">
						Gain insights into student performance across your classes.
					</p>
				</header>

				{/* Class Selector */}
				<Select value={selectedClassId} onValueChange={handleClassChange}>
					<Tooltip>
						<TooltipTrigger asChild>
							<SelectTrigger className="w-[200px] bg-white border-2 border-gray-200 shadow-sm hover:border-primary hover:bg-gray-50 font-medium">
								<SelectValue placeholder="Select class">
									<span className="truncate block max-w-[150px]">
										{selectedClassId === "all"
											? "All Classes"
											: classes.find((c) => c.id === selectedClassId)?.name ||
											  "Select class"}
									</span>
								</SelectValue>
							</SelectTrigger>
						</TooltipTrigger>
						<TooltipContent>
							{selectedClassId === "all"
								? "All Classes"
								: classes.find((c) => c.id === selectedClassId)?.name ||
								  "Select class"}
						</TooltipContent>
					</Tooltip>
					<SelectContent>
						<SelectItem value="all">All Classes</SelectItem>
						{classes.map((c) => (
							<SelectItem key={c.id} value={c.id}>
								{c.name}
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				{/* Metrics Cards */}
				<div className="grid gap-6 md:grid-cols-3">
					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-semibold">
								Average score
							</CardTitle>
							<Trophy className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							<div
								className={`text-3xl font-black ${getScoreColor(
									analyticsData.averageScore
								)}`}
							>
								{analyticsData.averageScore}%
							</div>
							<p className="text-xs text-muted-background">Across all cases</p>
						</CardContent>
					</Card>

					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-semibold">
								Sessions analysed
							</CardTitle>
							<Files className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							<div className="text-3xl font-black">
								{analyticsData.sessionsAnalyzed}
							</div>
							<p className="text-xs text-muted-background">
								Across {analyticsData.totalStudents} students
							</p>
						</CardContent>
					</Card>

					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-semibold">
								Completion rate
							</CardTitle>
							<CircleCheckBig className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							<div
								className={`text-3xl font-black ${getScoreColor(
									analyticsData.completionRate
								)}`}
							>
								{analyticsData.completionRate}%
							</div>
							<p className="text-xs text-muted-background">From all students</p>
						</CardContent>
					</Card>
				</div>

				{/* Charts */}
				<div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
					{/* Performance Distribution Chart */}
					<Card className="lg:col-span-1 bg-brand-slate-blue/5">
						<CardHeader>
							<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
								<ChartBar className="h-6 w-6" />
								Score distribution
							</CardTitle>
							<CardDescription className="text-xs">
								Distribution of student scores across different performance
								ranges.
							</CardDescription>
						</CardHeader>
						<CardContent>
							{analyticsData.performanceDistribution.some(
								(d) => d.sessions > 0
							) ? (
								<ChartContainer
									config={{ sessions: { label: "Sessions" } }}
									className="aspect-[4/3] w-full"
								>
									<ResponsiveContainer width="100%" height="100%">
										<BarChart
											data={analyticsData.performanceDistribution}
											layout="vertical"
											margin={{ top: 20, right: 60, left: 20, bottom: 30 }}
										>
											<CartesianGrid horizontal={false} />
											<XAxis type="number" />
											<YAxis
												dataKey="range"
												type="category"
												tickLine={false}
												axisLine={false}
												tickMargin={8}
												width={60}
											/>
											<ChartTooltip
												cursor={false}
												content={<ChartTooltipContent hideLabel />}
												formatter={(value, _name, props) => (
													<div className="flex items-center">
														<span
															className="w-2.5 h-2.5 mr-2 rounded-full"
															style={{ backgroundColor: props.payload.fill }}
														/>
														{`${props.payload.range}: ${value} sessions`}
													</div>
												)}
											/>
											<Bar dataKey="sessions" radius={5}>
												<LabelList
													dataKey="sessions"
													position="right"
													offset={8}
													className="fill-foreground"
													fontSize={11}
												/>
											</Bar>
										</BarChart>
									</ResponsiveContainer>
								</ChartContainer>
							) : (
								<div className="aspect-[4/3] w-full flex items-center justify-center">
									<p className="text-muted-foreground">
										No session data available
									</p>
								</div>
							)}
						</CardContent>
					</Card>

					{/* Category Performance Chart */}
					<Card className="lg:col-span-1 bg-brand-slate-blue/5">
						<CardHeader>
							<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
								<ChartColumn className="h-6 w-6" />
								Average score by learning domain
							</CardTitle>
							<CardDescription className="text-xs">
								Performance across different learning domains.
							</CardDescription>
						</CardHeader>
						<CardContent>
							{analyticsData.domainPerformance.length > 0 ? (
								<ChartContainer
									config={{
										averageScore: {
											label: "Avg. Score",
											color: "hsl(var(--chart-2))",
										},
									}}
									className="aspect-[4/3] w-full"
								>
									<ResponsiveContainer width="100%" height="100%">
										<BarChart
											data={analyticsData.domainPerformance}
											margin={{ top: 40, right: 30, left: 0, bottom: 40 }}
											barCategoryGap="20%"
										>
											<CartesianGrid vertical={false} />
											<XAxis
												dataKey="domain"
												tickLine={false}
												axisLine={false}
												tickMargin={8}
												angle={
													analyticsData.domainPerformance.length > 3 ? -20 : 0
												}
												textAnchor={
													analyticsData.domainPerformance.length > 3
														? "end"
														: "middle"
												}
												height={60}
												interval={0}
												tick={{ fontSize: 11 }}
											/>
											<YAxis domain={[0, 100]} />
											<ChartTooltip content={<ChartTooltipContent />} />
											<Bar
												dataKey="averageScore"
												name="Average Score"
												fill="var(--color-averageScore)"
												radius={4}
												maxBarSize={80}
											>
												<LabelList
													dataKey="averageScore"
													position="top"
													offset={8}
													className="fill-foreground"
													fontSize={12}
													formatter={(value: number) => `${value}%`}
												/>
											</Bar>
										</BarChart>
									</ResponsiveContainer>
								</ChartContainer>
							) : (
								<div className="aspect-[4/3] w-full flex items-center justify-center">
									<p className="text-muted-foreground">
										No category data available
									</p>
								</div>
							)}
						</CardContent>
					</Card>
				</div>

				{/* Sessions Overview */}
				<Card className="bg-brand-slate-blue/5">
					<CardHeader>
						<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
							<ListTodo className="h-6 w-6" />
							Individual student case performance
						</CardTitle>
						<CardDescription className="text-xs">
							An overview of your student&apos;s completed cases.
						</CardDescription>
					</CardHeader>
					<CardContent>
						{analyticsData.completedSessions.length === 0 ? (
							<div className="text-center py-8">
								<p className="text-muted-foreground">
									No completed sessions found.
								</p>
							</div>
						) : (
							<>
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Case name</TableHead>
											<TableHead>Class</TableHead>
											<TableHead>Student name</TableHead>
											<TableHead>Completed date</TableHead>
											<TableHead>Score</TableHead>
											<TableHead className="text-right"></TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{paginatedSessions.map((session) => (
											<TableRow key={session.id}>
												<TableCell className="font-medium">
													{session.case?.case_name || "-"}
												</TableCell>
												<TableCell>{session.class?.name || "-"}</TableCell>
												<TableCell className="font-medium">
													{session.student?.user_details?.full_name || "-"}
												</TableCell>
												<TableCell>
													{formatDate(session.completed_at)}
												</TableCell>
												<TableCell>{session.score ?? 0}%</TableCell>
												<TableCell className="text-right">
													<Button
														variant="default"
														size="sm"
														onClick={() => handleViewSession(session.id)}
													>
														View
													</Button>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>

								{/* Pagination */}
								{totalPages > 1 && (
									<div className="flex items-center justify-between mt-4 pt-4 border-t">
										<p className="text-sm text-muted-foreground">
											Showing {(currentPage - 1) * SESSIONS_PER_PAGE + 1} to{" "}
											{Math.min(
												currentPage * SESSIONS_PER_PAGE,
												analyticsData.completedSessions.length
											)}{" "}
											of {analyticsData.completedSessions.length} sessions
										</p>
										<div className="flex items-center gap-2">
											<Button
												variant="outline"
												size="sm"
												onClick={() =>
													setCurrentPage((p) => Math.max(1, p - 1))
												}
												disabled={currentPage === 1}
											>
												Previous
											</Button>
											<span className="text-sm text-muted-foreground px-2">
												Page {currentPage} of {totalPages}
											</span>
											<Button
												variant="outline"
												size="sm"
												onClick={() =>
													setCurrentPage((p) => Math.min(totalPages, p + 1))
												}
												disabled={currentPage === totalPages}
											>
												Next
											</Button>
										</div>
									</div>
								)}
							</>
						)}
					</CardContent>
				</Card>
			</div>
		</EducatorProtectedRoute>
	);
}
