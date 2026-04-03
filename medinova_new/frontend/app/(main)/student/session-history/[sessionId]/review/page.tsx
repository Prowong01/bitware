"use client";

import StudentProtectedRoute from "@/components/auth/student-protected-route";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@/contexts/user-context";
import {
	ActionLog,
	OrderInvestigationActionDetails,
	MedicationActionDetails,
	SessionModel,
	ExaminationActionDetails,
	DocumentationActionDetails,
} from "@/lib/models/session-model";
import { SessionOperation } from "@/lib/operations/session-operation";
import {
	formatCategory,
	getCategoryColor,
	getDifficultyDotColor,
	getDifficultyLevel,
} from "@/lib/utils/ui-helper";
import { Calendar, CircleUserRound, Clock, MoveLeft, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface SessionReviewProps {
	params: {
		sessionId: string;
	};
}

export default function SessionReviewPage({ params }: SessionReviewProps) {
	const [sessionData, setSessionData] = useState<SessionModel>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const router = useRouter();
	const { profile, loading: userLoading, error: userError } = useUser();

	const sessionOperation = new SessionOperation();

	useEffect(() => {
		if (sessionData != null) return;
		loadData();
	});

	const getTimestamp = (timestamp: string) => {
		const diffSec =
			(new Date(timestamp).getTime() -
				new Date(sessionData.created_at).getTime()) /
			1000;

		const min = Math.floor(diffSec / 60);
		const sec = Math.floor(diffSec % 60);
		return `${min}:${sec.toString().padStart(2, "0")}`;
	};

	const getDateTimestamp = (timestamp: string) => {
		const date = new Date(timestamp).toLocaleString();
		return date;
	};

	const loadData = async () => {
		try {
			setLoading(true);
			setError(null);

			const sessionId = (await params).sessionId;
			const result = await sessionOperation.getSessionById(sessionId!);
			setSessionData(result);

			if (!result) {
				throw new Error("Session not found");
			}
		} catch (error) {
			if (error instanceof Error) {
				setError(error.message);
			}

			console.error("Error fetching session result:", error);
		} finally {
			setLoading(false);
		}
	};

	const getActionLogDetails = (action: ActionLog) => {
		switch (action.action) {
			case "order_investigation":
				return (
					<div className="col-span-2 text-sm">
						<strong>Investigation request</strong>
						<br />
						{(action.details as OrderInvestigationActionDetails).investigation}
					</div>
				);
			case "prescribe_medication":
				return (
					<div className="col-span-2 text-sm">
						<strong>Prescribe medication</strong>
						<br />
						{(action.details as MedicationActionDetails).medication.name}
					</div>
				);
			case "remove_medication":
				return (
					<div className="col-span-2 text-sm">
						<strong>Discountinued medication</strong>
						<br />
						{(action.details as MedicationActionDetails).medication.name}
					</div>
				);
			case "add_documentation":
				return (
					<div className="col-span-2 text-sm">
						<strong>Documentation added</strong>
						<br />
						{(action.details as DocumentationActionDetails).documentation.type +
							"-" +
							(action.details as DocumentationActionDetails).documentation
								.title}
					</div>
				);
			case "remove_documentation":
				return (
					<div className="col-span-2 text-sm">
						<strong>Documentation removed</strong>
						<br />
						{(action.details as DocumentationActionDetails).documentation.type +
							"-" +
							(action.details as DocumentationActionDetails).documentation
								.title}
					</div>
				);
			case "save_documentation":
				return (
					<div className="col-span-2 text-sm">
						<strong>Documentation saved</strong>
						<br />
						{(action.details as DocumentationActionDetails).documentation.type +
							"-" +
							(action.details as DocumentationActionDetails).documentation
								.title}
					</div>
				);
			case "record_examination":
				return (
					<div className="col-span-2 text-sm">
						<strong>Examination recorded</strong>
						<br />
						{(action.details as ExaminationActionDetails).examination.part}
					</div>
				);
			default:
				return <div className="text-sm">Unknown action</div>;
		}
	};

	if (loading || userLoading) {
		return (
			<div className="space-y-6">
				<header className="flex items-center justify-between">
					<Skeleton className="h-10 w-32" />
				</header>
				<div className="flex flex-row justify-between items-stretch gap-6">
					<div className="w-full">
						<Card className="h-full">
							<CardHeader>
								<Skeleton className="h-6 w-32" />
								<Skeleton className="h-6 w-32" />
								<Skeleton className="h-6 w-32" />
							</CardHeader>
						</Card>
					</div>
					<div className="w-full space-y-6">
						{[...Array(6)].map((_, i) => (
							<Card key={i}>
								<CardHeader>
									<Skeleton className="h-6 w-32" />
								</CardHeader>
							</Card>
						))}
					</div>
				</div>
			</div>
		);
	}

	if (error) {
		const displayError = error || userError || "An unknown error occurred";
		return (
			<StudentProtectedRoute>
				<div className="space-y-6">
					<Button onClick={() => router.push(`/student/session-history`)}>
						<MoveLeft />
						Back
					</Button>
					<div className="flex justify-center items-center w-full">
						<Card className="w-full">
							<CardHeader>
								<CardTitle>Error Loading Session Details</CardTitle>
							</CardHeader>
							<CardContent>
								<p className="text-destructive mb-4">{displayError}</p>
								<Button onClick={loadData} disabled={!profile}>
									Try Again
								</Button>
							</CardContent>
						</Card>
					</div>
				</div>
			</StudentProtectedRoute>
		);
	}

	return (
		<StudentProtectedRoute>
			<div>
				<Button
					className="mb-6"
					onClick={() => router.push(`/student/session-history`)}
				>
					<MoveLeft />
					Back
				</Button>
				{/*<h1 className="font-bold text-xl mb-6">Session review</h1>*/}
				<div className="w-full flex flex-col md:flex-row justify-center items-stretch gap-6">
					<div className="w-full grid md:grid-cols-3 gap-2.5">
						<Card className="md:col-span-3 bg-brand-slate-blue/5">
							<CardHeader>
								<CardTitle className="flex flex-row items-center text-2xl">
									<CircleUserRound className="h-10 w-10 mr-2" />
									<span>{sessionData.case.patient_data.name}</span>
									<span className="font-light">
										, {sessionData.case.patient_data.age}
									</span>
								</CardTitle>
								<CardDescription className="space-y-2">
									<div className="flex flex-col border px-2 py-1 rounded-lg w-full bg-brand-slate-blue/5">
										<span className="text-xs font-light">Class:</span>
										<span className="text-xs font-medium">
											{sessionData?.class?.name || "N/A"}
										</span>
									</div>
									<div className="flex flex-row justify-start items-center gap-10">
										<div
											className={`${getCategoryColor(
												sessionData.case.case_category
											)} rounded-xl border w-fit px-2 text-sm`}
										>
											{formatCategory(sessionData.case.case_category)}
										</div>
										<div
											className="text-muted-foreground flex items-center gap-1 text-xs border rounded-lg py-1 px-2 w-fit"
											aria-label={`Difficulty: ${
												sessionData.case.case_difficulty || "Unknown"
											}`}
										>
											Difficulty:&nbsp;
											{Array.from({ length: 3 }).map((_, i) => {
												const level = getDifficultyLevel(
													sessionData.case.case_difficulty || "Unknown"
												);
												const filled = i < level;
												const colorClass = filled
													? getDifficultyDotColor(
															sessionData.case.case_difficulty
													  )
													: "border border-gray-300 bg-transparent";
												return (
													<span
														key={i}
														className={`${colorClass} w-2 h-2 rounded-full`}
													/>
												);
											})}
										</div>
										<span className="flex flex-row items-center gap-1">
											<Clock className="h-3 w-3 stroke-2" />{" "}
											{sessionData.duration} minutes
										</span>
										<span className="flex flex-row items-center gap-1">
											<Calendar className="h-3 w-3 stroke-2" />
											{getDateTimestamp(sessionData.completed_at)}
										</span>
									</div>
								</CardDescription>
							</CardHeader>
							<CardContent>
								<div className="space-y-3">
									<p className="text-sm">
										{sessionData.feedback.summary.case_summary}
									</p>
								</div>
							</CardContent>
						</Card>
						<Card className="md:col-span-1 bg-brand-slate-blue/5">
							<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg text-background">
								<CardTitle className="text-lg">Performed actions</CardTitle>
								<CardDescription className="text-background text-xs">
									Review your actions during the session
								</CardDescription>
							</CardHeader>
							<CardContent className="pt-3">
								{sessionData.action_log?.length === 0 ? (
									<p>No actions performed during this session.</p>
								) : (
									<div className="space-y-2">
										<div className="grid grid-cols-3 gap-5 text-sm">
											<div>{getTimestamp(sessionData.created_at)}</div>
											Case started
										</div>
										{sessionData.action_log?.map((action, index) => (
											<div className="grid grid-cols-3 gap-5" key={index}>
												<div className="text-sm">
													{getTimestamp(action.timestamp)}
												</div>
												{getActionLogDetails(action)}
											</div>
										))}
										<div className="grid grid-cols-3 gap-5 text-sm">
											<div>{getTimestamp(sessionData.completed_at)}</div>
											Case ended
										</div>
									</div>
								)}
							</CardContent>
						</Card>
						<Card className="md:col-span-2 p-0 border-0 shadow-none">
							<CardContent className="p-0">
								<div className="space-y-3">
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Overall</h3>
													<span>
														{sessionData.feedback.overall.score || 0}%
													</span>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<p className="text-sm">
												{sessionData.feedback.overall.comment ||
													"No feedback provided."}
											</p>
										</CardContent>
									</Card>
									<p className="text-sm py-3">
										<strong>Learning point:&nbsp;</strong>
										{sessionData.feedback.summary.learning_point}
									</p>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Communication: Clarity</h3>
													<span>
														{sessionData.feedback.communication_skills.clarity
															.score || 0}
														%
													</span>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<p className="text-sm">
												{sessionData.feedback.communication_skills.clarity
													.comment || "No feedback provided."}
											</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Communication: Empathy</h3>
													<span>
														{sessionData.feedback.communication_skills.empathy
															.score || 0}
														%
													</span>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<p className="text-sm">
												{sessionData.feedback.communication_skills.empathy
													.comment || "No feedback provided."}
											</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Communication: Jargon</h3>
													<span>
														{sessionData.feedback.communication_skills.jargon
															.score || 0}
														%
													</span>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<p className="text-sm">
												{sessionData.feedback.communication_skills.jargon
													.comment || "No feedback provided."}
											</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Clinical Skills</h3>
													<span>
														{sessionData.feedback.clinical_skills.score || 0}%
													</span>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<p className="text-sm">
												{sessionData.feedback.clinical_skills.comment ||
													"No feedback provided."}
											</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Investigations</h3>
													<span>
														{sessionData.feedback.investigations.score || 0}%
													</span>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<p className="text-sm">
												{sessionData.feedback.investigations.comment ||
													"No feedback provided."}
											</p>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Documentation</h3>
													<span>
														{sessionData.feedback.documentation.score || 0}%
													</span>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<p className="text-sm">
												{sessionData.feedback.documentation.comment ||
													"No feedback provided."}
											</p>
										</CardContent>
									</Card>
								</div>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>
		</StudentProtectedRoute>
	);
}
