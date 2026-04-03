"use client";

import EducatorProtectedRoute from "@/components/auth/educator-protected-route";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useUser } from "@/contexts/user-context";
import { ClassListingRequestModel } from "@/lib/models/class-model";
import { SessionCompletionStatus, SortOrder } from "@/lib/models/enum";
import {
	SessionListingRequestModel,
	SessionModel,
	UpdateSessionModel,
} from "@/lib/models/session-model";
import { ClassOperation } from "@/lib/operations/class-operation";
import { SessionOperation } from "@/lib/operations/session-operation";
import {
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ListTodo, MoreHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SessionReview() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [sessions, setSessions] = useState<SessionModel[]>([]);
	const { profile, loading: userLoading, error: userError } = useUser();
	const router = useRouter();

	const classOperation = new ClassOperation();
	const sessionOperation = new SessionOperation();

	const fetchSessions = async () => {
		try {
			setLoading(true);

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

			const classResult = await classOperation.getClassesWithEnrollments(
				classModel
			);

			const model: SessionListingRequestModel = {
				sortBy: "completed_at",
				sortOrder: SortOrder.DESC,
				search: null,
				case_difficulty: null,
				case_category: null,
				student_id: null,
				class_id: classResult.data.map((c) => c.id),
				is_feedback_confirmed: false,
				completion_status: [SessionCompletionStatus.SUBMITTED],
				skip: null,
				take: null,
			};

			const result = await sessionOperation.getSessions(model);

			setSessions(result.data);
			setError(null);
		} catch (err) {
			console.error("Error fetching sessions for review:", err);
			setError(
				err instanceof Error
					? err.message
					: "Failed to fetch sessions for review"
			);
		} finally {
			setLoading(false);
		}
	};

	const handleConfirmFeedback = async (session: SessionModel) => {
		try {
			const model: UpdateSessionModel = {
				is_feedback_confirmed: true,
			};

			await sessionOperation.updateSession(session.id, model);

			setSessions((prevSessions) =>
				prevSessions.filter((s) => s.id !== session.id)
			);
		} catch (error) {
			console.error("Error confirming feedback:", error);
		}
	};

	const handleReviewFeedback = (session: SessionModel) => {
		router.push(`/educator/session-review/${session.id}`);
	};

	useEffect(() => {
		if (profile && !userLoading) {
			fetchSessions();
		}
	}, [profile]);

	if (loading || userLoading) {
		return (
			<div className="space-y-6 p-6">
				<header className="flex items-center justify-between">
					<div>
						<Skeleton className="h-8 w-48" />
						<Skeleton className="mt-2 h-4 w-96" />
					</div>
					<Skeleton className="h-10 w-32" />
				</header>
				<Card>
					<CardHeader>
						<Skeleton className="h-6 w-32" />
						<Skeleton className="h-4 w-64" />
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{[...Array(5)].map((_, i) => (
								<div
									key={i}
									className="flex justify-between items-center p-4 border rounded"
								>
									<Skeleton className="h-4 w-48" />
									<Skeleton className="h-4 w-16" />
									<Skeleton className="h-8 w-8" />
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (error || userError) {
		const displayError = error || userError || "An unknown error occurred";
		return (
			<EducatorProtectedRoute>
				<div className="space-y-6 p-6">
					<header className="flex items-center justify-between">
						<div>
							<h1 className="text-2xl font-bold">Session Feedback Review</h1>
							<p className="text-muted-foreground">
								Browse and review sessions feedback.
							</p>
						</div>
					</header>
					<Card>
						<CardHeader>
							<CardTitle>Error Loading Sessions</CardTitle>
						</CardHeader>
						<CardContent>
							<p className="text-destructive mb-4">{displayError}</p>
							<Button onClick={fetchSessions} disabled={!profile}>
								Try Again
							</Button>
						</CardContent>
					</Card>
				</div>
			</EducatorProtectedRoute>
		);
	}

	const formatDate = (dateString: string | null) => {
		if (!dateString) return "-";
		const date = new Date(dateString);
		return date.toLocaleDateString("en-GB", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
		});
	};

	return (
		<EducatorProtectedRoute>
			<div className="space-y-6 p-6">
				<header className="flex items-center justify-between">
					<div>
						<h1 className="text-2xl font-bold">Session Feedback Review</h1>
						<p className="text-muted-foreground">
							Browse and review sessions feedback.
						</p>
					</div>
				</header>

				<Card className="bg-brand-slate-blue/5">
					<CardHeader>
						<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold"><ListTodo className="h-6 w-6" />Sessions for review</CardTitle>
						<CardDescription className="text-xs">
							A list of all sessions completed by your students awaiting your feedback.
						</CardDescription>
					</CardHeader>
					<CardContent>
						{sessions.length === 0 ? (
							<div className="text-center py-8">
								<p className="text-muted-foreground mb-4">
									No sessions pending review.
								</p>
							</div>
						) : (
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Case name</TableHead>
										<TableHead className="text-center">Class name</TableHead>
										<TableHead className="text-center">Student name</TableHead>
										<TableHead className="text-center">Completed date</TableHead>
										<TableHead className="text-center">Score</TableHead>
										<TableHead className="text-center">Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{sessions.map((s) => (
										<TableRow key={s.id}>
											<TableCell className="font-medium">
												{s.case.case_name}
											</TableCell>
											<TableCell className="text-center">
												{s.class.name}
											</TableCell>
											<TableCell className="text-center">
												{s.student.user_details.full_name}
											</TableCell>
											<TableCell className="text-center">
												{formatDate(s.completed_at)}
											</TableCell>
											<TableCell className="text-center">
												{s.score || 0}%
											</TableCell>
											<TableCell className="text-right">
												<Button onClick={() => handleReviewFeedback(s)}>
													Review
												</Button>
												<DropdownMenu>
													<DropdownMenuTrigger asChild>
														<Button variant="ghost" size="icon">
															<MoreHorizontal className="h-4 w-4" />
															<span className="sr-only">Actions</span>
														</Button>
													</DropdownMenuTrigger>
													<DropdownMenuContent align="end">
														<DropdownMenuLabel>Actions</DropdownMenuLabel>
														<DropdownMenuItem
															onClick={() => handleReviewFeedback(s)}
														>
															Review Feedback
														</DropdownMenuItem>
														<DropdownMenuItem
															onClick={() => handleConfirmFeedback(s)}
														>
															Confirm Feedback
														</DropdownMenuItem>
													</DropdownMenuContent>
												</DropdownMenu>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						)}
					</CardContent>
				</Card>
			</div>
		</EducatorProtectedRoute>
	);
}
