"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Search,
	Eye,
	Download,
	Clock,
	Calendar,
	TrendingUp,
	AlertCircle,
	FileCheck,
	Trophy,
} from "lucide-react";
import { useUser } from "@/contexts/user-context";
import { SessionOperation } from "@/lib/operations/session-operation";
import {
	SessionHistoryItem,
	SessionListingRequestModel,
} from "@/lib/models/session-model";
import { SessionCompletionStatus, SortOrder } from "@/lib/models/enum";
import Link from "next/link";
import StudentProtectedRoute from "@/components/auth/student-protected-route";
import { ClassListingRequestModel, ClassModel } from "@/lib/models/class-model";
import { ClassOperation } from "@/lib/operations/class-operation";

export default function SessionHistory() {
	const { user, profile, loading: userLoading } = useUser();
	const [sessions, setSessions] = useState<SessionHistoryItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [searchTerm, setSearchTerm] = useState("");
	const [courseFilter, setCourseFilter] = useState("all");
	const [sortBy, setSortBy] = useState<any>("completed_at");
	const [courseOptions, setCourseOptions] = useState<ClassModel[]>([]);
	const sessionOperation = new SessionOperation();

	// Fetch student sessions from Supabase
	useEffect(() => {
		const fetchSessions = async () => {
			try {
				setLoading(true);
				setError(null);

				const studentId = profile?.id;

				// Query sessions with joined case and instructor data
				const model: SessionListingRequestModel = {
					sortBy: sortBy,
					sortOrder: SortOrder.DESC,
					search: searchTerm,
					case_difficulty: null,
					case_category: null,
					student_id: [studentId],
					class_id: courseFilter !== "all" ? [courseFilter] : null,
					is_feedback_confirmed: null,
					completion_status: [SessionCompletionStatus.SUBMITTED],
					skip: null,
					take: null,
				};

				const result = await sessionOperation.getSessions(model);

				if (error) throw error;

				// Get instructor names for the cases
				const instructorMap = new Map(
					result.data.map((session) => [
						session.case?.creator?.id || "Unknown educator",
						session.case?.creator?.user_details.full_name || "Unknown educator",
					]) || []
				);

				// Transform the data to match our SessionHistoryItem interface
				const transformedSessions: SessionHistoryItem[] = result.data.map(
					(session: any) => {
						const caseData = session.case;
						const instructorName =
							instructorMap.get(caseData?.creator?.id) || "Unknown educator";

						// Calculate attempt number by checking how many sessions exist for this case
						const attemptNumber = 1; // Simplified for now - could count previous sessions for same case

						// Extract actions text
						let actionsText = "No actions available";
						if (session.actions) {
							if (typeof session.actions === "string") {
								actionsText = session.actions;
							} else if (session.actions.completion_status) {
								const investigationCount =
									session.actions.investigations?.length || 0;
								const prescriptionCount =
									session.actions.prescriptions?.length || 0;
								const discontinuedCount =
									session.actions.discontinued_medications?.length || 0;

								actionsText = `Case ${session.actions.completion_status}`;
								if (investigationCount > 0) {
									actionsText += ` with ${investigationCount} investigation${
										investigationCount !== 1 ? "s" : ""
									}`;
								}
								if (prescriptionCount > 0) {
									actionsText += ` and ${prescriptionCount} prescription${
										prescriptionCount !== 1 ? "s" : ""
									}`;
								}
								if (discontinuedCount > 0) {
									actionsText += ` (${discontinuedCount} medication${
										discontinuedCount !== 1 ? "s" : ""
									} discontinued)`;
								}
							}
						}

						// Calculate actual duration from timestamps
						const actualDurationMinutes =
							session.created_at && session.completed_at
								? Math.round(
										(new Date(session.completed_at).getTime() -
											new Date(session.created_at).getTime()) /
											(1000 * 60)
								  )
								: session.duration || 0;

						return {
							id: session.id,
							caseTitle: caseData?.case_name,
							patientName: caseData?.patient_data?.name || "Unknown Patient",
							patientAge: caseData?.patient_data?.age || 0,
							course: caseData?.case_category || "Other",
							instructor: instructorName,
							completedDate: session.completed_at,
							duration: actualDurationMinutes
								? `${actualDurationMinutes} min`
								: "Unknown",
							score: session.score || 0,
							status: session.completion_status || "completed",
							attempt: attemptNumber,
							actions: actionsText,
							is_feedback_confirmed: session.is_feedback_confirmed,
						};
					}
				);

				setSessions(transformedSessions);
			} catch (err) {
				console.error("Error fetching sessions:", err);
				setError("Failed to load session history. Please try again.");
			} finally {
				setLoading(false);
			}
		};

		const fetchClasses = async () => {
			try {
				setLoading(true);

				const classOperation = new ClassOperation();

				const model: ClassListingRequestModel = {
					sortBy: "created_at",
					sortOrder: SortOrder.DESC,
					class_status: null,
					institution_id: profile?.profile_institutions?.[0].institution_id
						? [profile.profile_institutions[0].institution_id]
						: null,
					educator_id: null,
					search: null,
					skip: null,
					take: null,
				};

				const result = await classOperation.getClassesWithEnrollments(model);

				setCourseOptions(result.data);
				setError(null);
			} catch (err) {
				console.error("Error fetching classes:", err);
				setError(
					err instanceof Error ? err.message : "Failed to fetch classes"
				);
			} finally {
				setLoading(false);
			}
		};

		if (profile && !userLoading) {
			fetchSessions();
			fetchClasses();
		}
	}, [user, profile, userLoading, searchTerm, courseFilter, sortBy]);

	const getScoreColor = (score: number) => {
		if (score >= 90) return "text-brand-green";
		if (score >= 75) return "text-brand-blue";
		if (score >= 50) return "text-brand-yellow";
		return "text-brand-red";
	};

	const getScoreBadge = (score: number) => {
		if (score >= 90)
			return (
				<Badge className="bg-brand-green text-brand-dark-blue hover:bg-brand-green/80">
					Excellent
				</Badge>
			);
		if (score >= 80)
			return (
				<Badge className="bg-brand-blue text-brand-dark-blue hover:bg-brand-blue/80">
					Good
				</Badge>
			);
		if (score >= 70)
			return (
				<Badge className="bg-brand-yellow text-brand-dark-blue hover:bg-brand-yellow/80">
					Fair
				</Badge>
			);
		return (
			<Badge className="bg-brand-red text-brand-dark-blue hover:bg-brand-red/80">
				Needs Improvement
			</Badge>
		);
	};

	// Calculate statistics
	const averageScore =
		sessions.length > 0
			? Math.round(
					sessions.reduce((acc, session) => acc + session.score, 0) /
						sessions.length
			  )
			: 0;
	const totalSessions = sessions.length;
	const averageTime =
		sessions.length > 0
			? sessions.reduce((acc, session) => {
					const minutes = parseInt(session.duration.split(" ")[0]) || 0;
					return acc + minutes;
			  }, 0) / sessions.length
			: 0;

	if (error) {
		return (
			<StudentProtectedRoute>
				<div className="p-6 space-y-6">
					<div className="text-center">
						<AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
						<div className="text-lg text-red-600">{error}</div>
						<Button
							onClick={() => window.location.reload()}
							className="mt-4"
							variant="outline"
						>
							Try Again
						</Button>
					</div>
				</div>
			</StudentProtectedRoute>
		);
	}

	return (
		<StudentProtectedRoute>
			<div className="p-6 space-y-6">
				<div>
					<h1 className="text-3xl font-bold">Session history</h1>
					<p className="text-muted-foreground">
						Review feedback from your completed sessions.
					</p>
				</div>

				{/* Summary Stats */}
				<div className="grid gap-4 md:grid-cols-3">
					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-semibold">
								Cases completed
							</CardTitle>
							<FileCheck className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							<div className="text-4xl font-black">{totalSessions}</div>
							<p className="text-xs text-muted-background">
								Unique cases completed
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
							</div>
							<p className="text-xs text-muted-background">Across all cases</p>
						</CardContent>
					</Card>

					<Card className="bg-brand-slate-blue text-background">
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-semibold">
								Average time
							</CardTitle>
							<Clock className="h-6 w-6 text-muted-background" />
						</CardHeader>
						<CardContent>
							<div className="text-4xl font-black">
								{Math.floor(averageTime / 60)}h {Math.round(averageTime % 60)}m
							</div>
							<p className="text-xs text-muted-background">Spent per case</p>
						</CardContent>
					</Card>
				</div>

				{/* Filters */}
				<div className="flex gap-4 items-center">
					{/*<div className="relative flex-1 max-w-sm">
						<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
						<Input
							placeholder="Search sessions..."
							className="pl-10"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
					</div>*/}
					<Select value={courseFilter} onValueChange={setCourseFilter}>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Filter by course" />
						</SelectTrigger>
						<SelectContent className="max-h-[300px] overflow-y-auto">
							<SelectItem value="all">All Courses</SelectItem>
							{courseOptions.map((course) => (
								<SelectItem key={course.id} value={course.id}>
									{course.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<Select value={sortBy} onValueChange={setSortBy}>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Sort by" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="completed_at">Date (Newest)</SelectItem>
							<SelectItem value="score">Score (Highest)</SelectItem>
							<SelectItem value="duration">Duration</SelectItem>
						</SelectContent>
					</Select>
				</div>

				{/* Session List */}
				{loading ? (
					<div className="space-y-4">
						{[1, 2, 3].map((i) => (
							<Card key={i}>
								<CardContent className="p-6">
									<div className="animate-pulse">
										<div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
										<div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
										<div className="h-3 bg-gray-200 rounded w-2/3"></div>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				) : sessions.length === 0 ? (
					<div className="text-center py-8">
						<Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
						<h3 className="text-lg font-medium text-gray-900 mb-2">
							No sessions found
						</h3>
						<p className="text-gray-500">
							{searchTerm || courseFilter !== "all"
								? "Try adjusting your search or filters"
								: "You haven't completed any case sessions yet"}
						</p>
					</div>
				) : (
					<div className="space-y-4">
						{sessions.map((session) => (
							<Card key={session.id} className="bg-brand-slate-blue/5">
								<CardContent className="p-6">
									<div className="flex items-center justify-between">
										<div className="space-y-2">
											<div className="flex items-center gap-3">
												<h3 className="font-semibold text-lg">
													{session.caseTitle}
												</h3>
												{/*getScoreBadge(session.score)*/}
												{session.attempt > 1 && (
													<Badge variant="outline">
														Attempt {session.attempt}
													</Badge>
												)}
											</div>
											<div className="flex items-center gap-3">
												<h3 className="font-light">
													{session.patientName}, {session.patientAge}
												</h3>
											</div>

											<div className="flex items-center gap-6 text-sm text-muted-foreground">
												<span>
													{session.course} • {session.instructor}
												</span>
												<span className="flex items-center gap-1">
													<Calendar className="h-3 w-3" />
													{new Date(session.completedDate).toLocaleDateString()}
												</span>
												<span className="flex items-center gap-1">
													<Clock className="h-3 w-3" />
													{session.duration}
												</span>
											</div>

											{/*<p className="text-sm text-muted-foreground italic">
												&quot;{session.actions}&quot;
											</p>*/}
										</div>

										<div className="text-right space-y-2">
											<div
												className={`text-2xl font-bold ${getScoreColor(
													session.score
												)}`}
											>
												{session.is_feedback_confirmed
													? session.score > 0
														? `${session.score}%`
														: "No Score"
													: "Pending educator review"}
											</div>
											{session.is_feedback_confirmed ? (
												<div className="flex gap-2">
													<Link
														href={`/student/session-history/${session.id}/review`}
													>
														<Button size="sm" variant="default">
															<Eye className="h-3 w-3 mr-1" />
															Review
														</Button>
													</Link>
													{/*<Button size="sm" variant="outline">
														<Download className="h-3 w-3 mr-1" />
														Export
													</Button>*/}
												</div>
											) : null}
										</div>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				)}
			</div>
		</StudentProtectedRoute>
	);
}
