"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Play,
	Clock,
	User,
	Calendar,
	Search,
	AlertCircle,
	Loader2,
	Filter,
	ChevronDown,
	CircleUserRound,
	FileX,
	CircleCheck,
	BadgeCheck,
} from "lucide-react";
import { useUser } from "@/contexts/user-context";
import {
	StudentAssignedCase,
	StudentAssignedCaseFilters,
	StudentAssignedCaseListingRequestModel,
} from "@/lib/models/case-assignment-model";
import { StartCaseConfirmation } from "@/components/student/start-case-confirmation";
import { ClassOperation } from "@/lib/operations/class-operation";
import {
	CaseDifficulty,
	CaseAssignmentStatus,
	SortOrder,
	ClassStatus,
	SessionCompletionStatus,
} from "@/lib/models/enum";
import { SessionOperation } from "@/lib/operations/session-operation";
import { CaseAssignmentOperation } from "@/lib/operations/case-assignment-operation";
import { ClassListingRequestModel } from "@/lib/models/class-model";
import { CreateSessionModel } from "@/lib/models/session-model";
import StudentProtectedRoute from "@/components/auth/student-protected-route";
import { getDifficultyDotColor, getDifficultyLevel } from "@/lib/utils/ui-helper";

export default function AssignedCases() {
	const { user, profile, loading: userLoading } = useUser();
	const router = useRouter();
	const [assignedCases, setAssignedCases] = useState<StudentAssignedCase[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [filters, setFilters] = useState<StudentAssignedCaseFilters>({
		search: "",
		sort_by: "due_date",
		sort_order: SortOrder.DESC,
	});
	const [showOverdue, setShowOverdue] = useState(false); // Default to hide overdue
	const [showCompleted, setShowCompleted] = useState(false); // Default to hide completed
	const [showNotStarted, setShowNotStarted] = useState(true);
	const [showInProgress, setShowInProgress] = useState(true);
	const [selectedCase, setSelectedCase] = useState<StudentAssignedCase | null>(
		null
	);
	const [showConfirmation, setShowConfirmation] = useState(false);
	// Class filter state (client-side filter)
	const [selectedClassesFilter, setSelectedClassesFilter] = useState<string[]>(
		[]
	);
	const toggleClassSelection = (cls: string) => {
		setSelectedClassesFilter((prev) =>
			prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
		);
	};

	const caseAssignmentOperation = new CaseAssignmentOperation();
	const classOperation = new ClassOperation();
	const sessionOperation = new SessionOperation();

	useEffect(() => {
		if (userLoading || !user || !profile) return;

		const fetchData = async () => {
			try {
				setLoading(true);
				setError(null);

				if (
					!profile.profile_institutions ||
					profile.profile_institutions.length === 0
				) {
					throw new Error("You have not joined any institution yet: You can joint an instution in your profile settings.");
				}

				// Prepare status filter
				const statusFilters: CaseAssignmentStatus[] = [];
				if (showNotStarted)
					statusFilters.push(CaseAssignmentStatus.NOT_STARTED);
				if (showInProgress)
					statusFilters.push(CaseAssignmentStatus.IN_PROGRESS);
				if (showCompleted) statusFilters.push(CaseAssignmentStatus.COMPLETED);
				if (showOverdue) statusFilters.push(CaseAssignmentStatus.OVERDUE);

				const caseAssignmentListingRequest: StudentAssignedCaseListingRequestModel =
				{
					search: filters.search || undefined,
					sortOrder: filters.sort_order,
					sortBy: filters.sort_by,
					status: statusFilters,
					skip: null,
					take: null,
				};

				const classListingRequest: ClassListingRequestModel = {
					class_status: [ClassStatus.ACTIVE],
					institution_id: [profile.profile_institutions?.[0]?.institution_id],
					educator_id: null,
					search: null,
					sortBy: "created_at",
					sortOrder: SortOrder.DESC,
					skip: null,
					take: null,
				};

				const [casesData] = await Promise.all([
					caseAssignmentOperation.getCaseAssignmentsByStudentId(
						profile.id,
						caseAssignmentListingRequest
					),
					classOperation.getClasses(classListingRequest),
				]);

				setAssignedCases(casesData.data);
			} catch (err) {
				console.error("Error fetching assigned cases:", err);
				setError(
					err instanceof Error ? err.message : "Failed to load assigned cases"
				);
			} finally {
				setLoading(false);
			}
		};

		fetchData();
	}, [
		user,
		profile,
		userLoading,
		filters,
		showNotStarted,
		showInProgress,
		showCompleted,
		showOverdue,
	]);

	const getStatusBadge = (case_: StudentAssignedCase) => {
		if (case_.completion_status === CaseAssignmentStatus.COMPLETED)
			return <Badge className="bg-green-600 hover:bg-green-600/80 text-white">Completed</Badge>;

		if (case_.completion_status === CaseAssignmentStatus.IN_PROGRESS)
			return <Badge className="bg-yellow-100 hover:bg-yellow-100/80 text-yellow-800 border-yellow-200">In Progress</Badge>;

		if (case_.is_overdue) return <Badge className="bg-black hover:bg-black/80 text-white">Overdue</Badge>;

		if (case_.days_until_due <= 1)
			return <Badge className="bg-red-600 hover:bg-red-600/80 text-white">Due Tomorrow</Badge>;

		return <Badge className="bg-red-50 hover:bg-red-50/80 text-red-800 border-red-100">Not Started</Badge>;
	};

	const getDifficultyColor = (difficulty: CaseDifficulty) => {
		switch (difficulty) {
			case CaseDifficulty.BEGINNER:
				return "text-green-600";
			case CaseDifficulty.INTERMEDIATE:
				return "text-yellow-600";
			case CaseDifficulty.ADVANCED:
				return "text-red-600";
			default:
				return "text-gray-600";
		}
	};

	const formatDifficulty = (difficulty: CaseDifficulty) => {
		return (
			difficulty.charAt(0).toUpperCase() + difficulty.slice(1).toLowerCase()
		);
	};

	const formatDueDate = (case_: StudentAssignedCase) => {
		if (
			case_.is_overdue &&
			case_.completion_status !== CaseAssignmentStatus.COMPLETED
		) {
			return `-${Math.abs(case_.days_until_due)} day(s)`;
		}
		if (
			case_.days_until_due === 0 &&
			case_.completion_status !== CaseAssignmentStatus.COMPLETED
		) {
			return "Today";
		}
		if (
			case_.days_until_due === 1 &&
			case_.completion_status !== CaseAssignmentStatus.COMPLETED
		) {
			return "Tomorrow";
		}
		if (
			case_.days_until_due < 0 &&
			case_.completion_status !== CaseAssignmentStatus.COMPLETED
		) {
			return `-${Math.abs(case_.days_until_due)} day(s)`;
		}
		return `${case_.days_until_due} day(s)`;
	};

	// const getUniqueClasses = () => {
	// 	const uniqueClasses = new Set(assignedCases.map((c) => c.class_name));
	// 	return Array.from(uniqueClasses);
	// };

	const handleStartCase = (case_: StudentAssignedCase) => {
		setSelectedCase(case_);
		setShowConfirmation(true);
	};

	const handleConfirmStart = async () => {
		if (!selectedCase || !profile) return;

		try {
			// Create a new session for this case
			const model: CreateSessionModel = {
				case_id: selectedCase.id,
				student_id: profile.id,
				class_id: selectedCase.class_id,
				max_duration: selectedCase.max_duration,
				completion_status: SessionCompletionStatus.IN_PROGRESS,
				is_new: true,
			};
			const sessionId = await sessionOperation.createSession(model);

			// Close the confirmation dialog
			setShowConfirmation(false);
			setSelectedCase(null);

			// Navigate to the case simulation page
			router.push(`/simulation/${selectedCase.id}?session=${sessionId}`);
		} catch (error) {
			console.error("Error starting case:", error);
			setError("Failed to start case. Please try again.");
			setShowConfirmation(false);
			setSelectedCase(null);
		}
	};

	const handleCancelStart = () => {
		setShowConfirmation(false);
		setSelectedCase(null);
	};

	// derive unique classes and displayed cases (apply class filter client-side)
	const uniqueClasses = Array.from(
		new Set(assignedCases.map((c) => c.class_name).filter(Boolean))
	);
	const displayedCases =
		selectedClassesFilter.length === 0
			? assignedCases
			: assignedCases.filter((c) => selectedClassesFilter.includes(c.class_name || ""));

	return (
		<StudentProtectedRoute>
			<div className="p-6 space-y-6">
				<div>
					<h1 className="text-3xl font-bold">Assigned cases</h1>
					<p className="text-muted-foreground">
						Complete cases assigned by your educators.
					</p>
				</div>

				{/* Filters */}
				<div className="flex gap-4 items-center flex-wrap">
					{/*<div className="relative flex-1 max-w-sm">
						<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
						<Input
							placeholder="Search cases..."
							className="pl-10"
							value={filters.search}
							onChange={(e) =>
								setFilters({ ...filters, search: e.target.value })
							}
						/>
					</div>*/}
					{/* <Select value={filters.course}>
					<SelectTrigger className="w-40">
						<SelectValue placeholder="Filter by course" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="all">All Courses</SelectItem>
						{getUniqueClasses().map((className) => (
							<SelectItem key={className} value={className}>
								{className}
							</SelectItem>
						))}
					</SelectContent>
				</Select> */}


					{/* Class Filter Popover */}
					<div className="flex items-center gap-2">
						<span className="text-sm font-medium text-muted-foreground">Class:</span>
						<Popover>
							<PopoverTrigger asChild>
								<Button
									variant="outline"
									size="sm"
									className="h-8 justify-between min-w-[140px]"
								>
									Filter by class
									<ChevronDown className="h-3 w-3 ml-1" />
								</Button>
							</PopoverTrigger>
							<PopoverContent className="w-64" align="start">
								<div className="space-y-3">
									<h4 className="font-medium text-sm">Filter by class</h4>
									<div className="max-h-48 overflow-y-auto space-y-2">
										{uniqueClasses.length === 0 ? (
											<p className="text-sm text-muted-foreground">No classes</p>
										) : (
											uniqueClasses.map((cls) => (
												<div key={cls} className="flex items-center space-x-2">
													<Checkbox
														id={`class-${cls}`}
														checked={selectedClassesFilter.includes(cls)}
														onCheckedChange={() => toggleClassSelection(cls)}
													/>
													<label htmlFor={`class-${cls}`} className="text-sm">
														{cls}
													</label>
												</div>
											))
										)}
									</div>
									<div className="pt-2 border-t flex gap-2">
										<Button
											variant="outline"
											size="sm"
											className="flex-1"
											onClick={() => setSelectedClassesFilter([])}
										>
											Show all
										</Button>
									</div>
								</div>
							</PopoverContent>
						</Popover>
					</div>

					{/* Case Status Filter Popover */}
					<div className="flex items-center gap-2">
						<span className="text-sm font-medium text-muted-foreground">
							Status:
						</span>
						<Popover>
							<PopoverTrigger asChild>
								<Button
									variant="outline"
									size="sm"
									className="h-8 justify-between min-w-[120px]"
								>
									<Filter className="h-3 w-3 mr-1" />
									Filter cases
									<ChevronDown className="h-3 w-3 ml-1" />
								</Button>
							</PopoverTrigger>
							<PopoverContent className="w-64" align="start">
								<div className="space-y-4">
									<div className="space-y-2">
										<h4 className="font-medium text-sm">Show cases:</h4>
										<div className="space-y-3">
											<div className="flex items-center space-x-2">
												<Checkbox
													id="not-started"
													checked={showNotStarted}
													onCheckedChange={(checked) =>
														setShowNotStarted(checked as boolean)
													}
												/>
												<label
													htmlFor="not-started"
													className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
												>
													Not Started
												</label>
											</div>
											<div className="flex items-center space-x-2">
												<Checkbox
													id="in-progress"
													checked={showInProgress}
													onCheckedChange={(checked) =>
														setShowInProgress(checked as boolean)
													}
												/>
												<label
													htmlFor="in-progress"
													className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
												>
													In Progress
												</label>
											</div>
											<div className="flex items-center space-x-2">
												<Checkbox
													id="completed"
													checked={showCompleted}
													onCheckedChange={(checked) =>
														setShowCompleted(checked as boolean)
													}
												/>
												<label
													htmlFor="completed"
													className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
												>
													Completed
												</label>
											</div>
											<div className="flex items-center space-x-2">
												<Checkbox
													id="overdue"
													checked={showOverdue}
													onCheckedChange={(checked) =>
														setShowOverdue(checked as boolean)
													}
												/>
												<label
													htmlFor="overdue"
													className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
												>
													Overdue
												</label>
											</div>
										</div>
									</div>
									<div className="pt-2 border-t">
										<Button
											variant="outline"
											size="sm"
											className="w-full"
											onClick={() => {
												setShowNotStarted(true);
												setShowInProgress(true);
												setShowCompleted(true);
												setShowOverdue(true);
											}}
										>
											Show All
										</Button>
									</div>
								</div>
							</PopoverContent>
						</Popover>
					</div>

				</div>

				{/* Loading and Error States */}
				{loading && (
					<div className="flex items-center justify-center py-8">
						<Loader2 className="h-8 w-8 animate-spin mr-2" />
						<span>Loading assigned cases...</span>
					</div>
				)}

				{error && (
					<div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
						<AlertCircle className="h-4 w-4 text-red-600" />
						<span className="text-red-800">{error}</span>
					</div>
				)}

				{/* Cases Grid */}
				{!loading && !error && (
					<div className="grid gap-6 md:grid-cols-3">
						{displayedCases.length === 0 ? (
							<div className="col-span-3 text-center py-8">
								<FileX className="text-muted-foreground stroke-1 m-auto mb-2 h-10 w-10" />
								<p className="text-muted-foreground">
									No cases match your current filters.
								</p>
								<p className="text-sm text-muted-foreground mt-2">
									Try adjusting your filter settings above.
								</p>
							</div>
						) : (
							displayedCases.map((case_) => (
								<Card
									key={`${case_.id}-${case_.assignment_id}`}
									className="relative bg-brand-slate-blue/5 hover:shadow-lg transition-shadow"
								>
									<CardHeader>
										<div className="flex justify-between items-start">
											<div className="space-y-1">
												<CardTitle className="flex flex-row text-2xl items-center">
													<CircleUserRound className="w-10 h-10 mr-2 stroke-1" />
													<div className="flex flex-col">
														<div className="flex flex-row">
															<span className="font-bold">{case_.patient_data?.name || "Unnamed Patient"}</span><span className="font-light">, {case_.patient_data?.age || "N/A"}</span>
														</div>
														<div className="text-xs font-light">
															Hospital number: <span className="font-medium">{case_.patient_data?.hospital_number || "######"}</span>
														</div>
													</div>
												</CardTitle>
												{/*<CardDescription>
													{case_.patient_data?.presentation ||
														`${case_.case_category} case`}
												</CardDescription>*/}
											</div>
										</div>
									</CardHeader>

									<CardContent className="space-y-4">
										<div className="flex flex-col border px-2 py-1 rounded-lg w-full bg-brand-slate-blue/5">
											<span className="text-xs font-light">Class:</span>
											<span className="text-xs font-medium">{case_.class_name}</span>
										</div>
										<div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
											<div className="flex items-center gap-2">
												<BadgeCheck className="h-4 w-4 text-muted-foreground" />
												<span>{case_.instructor_name}</span>
											</div>
											<div className="flex items-center gap-2">
												<Calendar className="h-4 w-4 text-muted-foreground" />
												<span>{formatDueDate(case_)}</span>
											</div>
											<div className="flex items-center gap-2">
												<Clock className="h-4 w-4 text-muted-foreground" />
												<span>{case_.max_duration} min</span>
											</div>
											<div className="flex items-center gap-2">
												{/*<div
													className="text-muted-foreground flex items-center gap-1 text-xs border rounded-lg py-1 px-2 w-fit"
													aria-label={`Difficulty: ${case_.case_difficulty || "Unknown"}`}
												>
													Difficulty:&nbsp;
													{Array.from({ length: 3 }).map((_, i) => {
														const level = getDifficultyLevel(case_.case_difficulty || "Unknown");
														const filled = i < level;
														const colorClass = filled ? getDifficultyDotColor(case_.case_difficulty) : "border border-gray-300 bg-transparent";
														return (
															<span
																key={i}
																className={`${colorClass} w-2 h-2 rounded-full`}
															/>
														);
													})}
												</div>*/}
												{/*<span
													className={`font-medium ${getDifficultyColor(
														case_.case_difficulty
													)}`}
												>
													{formatDifficulty(case_.case_difficulty)}
												</span>*/}
											</div>
										</div>

										<div className="space-y-2">
											<div className="flex justify-between text-sm">
												{getStatusBadge(case_)}
												<span>
													Attempts: {case_.attempts_made}/{case_.max_attempts}
												</span>
											</div>
											{case_.completion_status ===
												CaseAssignmentStatus.COMPLETED &&
												case_.score !== undefined && (
													<div className="space-y-1">
														<div className="flex justify-between text-sm">
															<span>Score</span>
															<span className="font-medium">
																{case_.score || "0"}%
															</span>
														</div>
														<Progress value={case_.score} className="bg-background" />
													</div>
												)}
										</div>

										<div className="flex gap-2">
											{case_.completion_status ===
												CaseAssignmentStatus.COMPLETED ? (
												<>
													{/*
												<Button variant="outline" className="flex-1">
													Review Case
												</Button>
												*/}
												</>
											) : (
												<Button
													className="flex-1"
													disabled={!case_.can_start}
													onClick={() => handleStartCase(case_)}
												>
													<Play className="h-4 w-4 mr-2" />
													{case_.completion_status ===
														CaseAssignmentStatus.IN_PROGRESS
														? "Continue"
														: "Start Case"}
												</Button>
											)}
											{case_.remaining_attempts > 0 &&
												case_.completion_status ===
												CaseAssignmentStatus.COMPLETED && (
													<>
														{/*<Button
														variant="outline"
														onClick={() => handleStartCase(case_)}
													>
														Retry
													</Button>*/}
													</>
												)}
										</div>
									</CardContent>
								</Card>
							))
						)}
					</div>
				)}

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
