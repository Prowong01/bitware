"use client";

import EducatorProtectedRoute from "@/components/auth/educator-protected-route";
import ReviewChatModal from "@/components/educator/review-chat-modal";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useUser } from "@/contexts/user-context";
import {
	ActionLog,
	Feedback,
	OrderInvestigationActionDetails,
	MedicationActionDetails,
	SessionModel,
	UpdateSessionModel,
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
import {
	Calendar,
	CheckCircle,
	CircleUserRound,
	Clock,
	MoveLeft,
	User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface SessionReviewProps {
	params: {
		sessionId: string;
	};
}

const initialData: Feedback = {
	summary: {
		case_summary: "",
		learning_point: "",
	},
	overall: { score: 0, comment: "" },
	communication_skills: {
		clarity: { score: 0, comment: "" },
		empathy: { score: 0, comment: "" },
		jargon: { score: 0, comment: "" },
	},
	clinical_skills: { score: 0, comment: "" },
	investigations: { score: 0, comment: "" },
	documentation: { score: 0, comment: "" },
};

export default function SessionReviewPage({ params }: SessionReviewProps) {
	const [sessionData, setSessionData] = useState<SessionModel>(null);
	const [sessionId, setSessionId] = useState<string | undefined>(undefined);
	const [loading, setLoading] = useState(true);
	const [confirming, setConfirming] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const router = useRouter();
	const { profile, loading: userLoading, error: userError } = useUser();
	const [viewModalOpen, setViewModalOpen] = useState(false);

	const sessionOperation = new SessionOperation();

	const [formData, setFormData] = useState<Feedback>(initialData);

	const handleReviewChat = () => {
		setViewModalOpen(true);
	};

	useEffect(() => {
		if (sessionData != null) return;
		loadData();
	});

	// Auto-resize textareas when formData changes
	useEffect(() => {
		const textareas = document.querySelectorAll("textarea");
		textareas.forEach((textarea) => {
			if (textarea instanceof HTMLTextAreaElement) {
				handleTextAreaResize(textarea);
			}
		});
	}, [formData]);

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
			setSessionId(sessionId);
			const result = await sessionOperation.getSessionById(sessionId!);
			setSessionData(result);
			setFormData(result.feedback);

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

	const handleTextAreaResize = (element: HTMLTextAreaElement) => {
		element.style.height = "auto";
		element.style.height = element.scrollHeight + "px";
	};

	const handleInputChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		const { name, value } = e.target;

		// Auto-resize textarea
		if (e.target instanceof HTMLTextAreaElement) {
			handleTextAreaResize(e.target);
		}

		if (name.startsWith("summary.")) {
			const field = name.split(".")[1];
			setFormData((prev) => ({
				...prev,
				summary: { ...prev.summary, [field]: value },
			}));
			return;
		}

		if (name.startsWith("overall.")) {
			const field = name.split(".")[1];
			setFormData((prev) => ({
				...prev,
				overall: { ...prev.overall, [field]: value },
			}));
			return;
		}

		if (name.startsWith("communication_skills.")) {
			const parts = name.split(".");
			const skill = parts[1];
			const field = parts[2];
			setFormData((prev) => ({
				...prev,
				communication_skills: {
					...prev.communication_skills,
					[skill]: { ...prev.communication_skills[skill], [field]: value },
				},
			}));
			return;
		}

		if (name.startsWith("clinical_skills.")) {
			const field = name.split(".")[1];
			setFormData((prev) => ({
				...prev,
				clinical_skills: { ...prev.clinical_skills, [field]: value },
			}));
			return;
		}

		if (name.startsWith("investigations.")) {
			const field = name.split(".")[1];
			setFormData((prev) => ({
				...prev,
				investigations: { ...prev.investigations, [field]: value },
			}));
			return;
		}

		if (name.startsWith("documentation.")) {
			const field = name.split(".")[1];
			setFormData((prev) => ({
				...prev,
				documentation: { ...prev.documentation, [field]: value },
			}));
			return;
		}

		setFormData((prev) => ({
			...prev,
			[name]: value,
		}));
	};

	const getActionLogDetails = (action: ActionLog) => {
		switch (action.action) {
			case "order_investigation":
				return (
					<div className="col-span-2">
						<div className="font-semibold text-sm mb-1">
							Investigation Request
						</div>
						<div className="text-sm text-muted-foreground">
							{
								(action.details as OrderInvestigationActionDetails)
									.investigation
							}
						</div>
					</div>
				);
			case "prescribe_medication":
				const medDetails = (action.details as MedicationActionDetails)
					.medication;
				return (
					<div className="col-span-2">
						<div className="font-semibold text-sm mb-1">
							Prescribe Medication
						</div>
						<div className="text-sm space-y-1">
							<div>
								<span className="font-medium">Name:</span>{" "}
								{medDetails.name || (
									<span className="text-muted-foreground italic">
										Not specified
									</span>
								)}
							</div>
							<div>
								<span className="font-medium">Dosage:</span>{" "}
								{medDetails.dosage || (
									<span className="text-muted-foreground italic">
										Not specified
									</span>
								)}
							</div>
							<div>
								<span className="font-medium">Route:</span>{" "}
								{medDetails.route || (
									<span className="text-muted-foreground italic">
										Not specified
									</span>
								)}
							</div>
							<div>
								<span className="font-medium">Frequency:</span>{" "}
								{medDetails.frequency || (
									<span className="text-muted-foreground italic">
										Not specified
									</span>
								)}
							</div>
							<div>
								<span className="font-medium">Duration:</span>{" "}
								{medDetails.duration || (
									<span className="text-muted-foreground italic">
										Not specified
									</span>
								)}
							</div>
							<div>
								<span className="font-medium">Special Instructions:</span>{" "}
								{medDetails.instructions || (
									<span className="text-muted-foreground italic">
										Not specified
									</span>
								)}
							</div>
							<div>
								<span className="font-medium">PRN:</span>{" "}
								{medDetails.prn ? "Yes" : "No"}
							</div>
						</div>
					</div>
				);
			case "remove_medication":
				return (
					<div className="col-span-2">
						<div className="font-semibold text-sm mb-1">
							Discontinued Medication
						</div>
						<div className="text-sm text-muted-foreground">
							{(action.details as MedicationActionDetails).medication.name}
						</div>
					</div>
				);
			case "add_documentation":
				const addDoc = (action.details as DocumentationActionDetails)
					.documentation;
				return (
					<div className="col-span-2">
						<div className="font-semibold text-sm mb-1">
							Documentation Added
						</div>
						<div className="text-sm space-y-1">
							<div>
								<span className="font-medium">Type:</span> {addDoc.type}
							</div>
							<div>
								<span className="font-medium">Title:</span> {addDoc.title}
							</div>
							{addDoc.content && (
								<div className="mt-2 p-2 bg-muted rounded-md">
									<div className="font-medium mb-1">Content:</div>
									<div className="text-xs whitespace-pre-wrap">
										{addDoc.content}
									</div>
								</div>
							)}
						</div>
					</div>
				);
			case "remove_documentation":
				const removeDoc = (action.details as DocumentationActionDetails)
					.documentation;
				return (
					<div className="col-span-2">
						<div className="font-semibold text-sm mb-1">
							Documentation Removed
						</div>
						<div className="text-sm text-muted-foreground">
							{removeDoc.type} - {removeDoc.title}
						</div>
					</div>
				);
			case "save_documentation":
				const saveDoc = (action.details as DocumentationActionDetails)
					.documentation;
				return (
					<div className="col-span-2">
						<div className="font-semibold text-sm mb-1">
							Documentation Saved
						</div>
						<div className="text-sm space-y-1">
							<div>
								<span className="font-medium">Type:</span> {saveDoc.type}
							</div>
							<div>
								<span className="font-medium">Title:</span> {saveDoc.title}
							</div>
							{saveDoc.content && (
								<div className="mt-2 p-2 bg-muted rounded-md">
									<div className="font-medium mb-1">Content:</div>
									<div className="text-xs whitespace-pre-wrap">
										{saveDoc.content}
									</div>
								</div>
							)}
						</div>
					</div>
				);
			case "record_examination":
				return (
					<div className="col-span-2">
						<div className="font-semibold text-sm mb-1">
							Examination Recorded
						</div>
						<div className="text-sm text-muted-foreground">
							{(action.details as ExaminationActionDetails).examination.part}
						</div>
					</div>
				);
			default:
				return <div className="text-sm">Unknown action</div>;
		}
	};

	const handleConfirmFeedback = async () => {
		try {
			setConfirming(true);

			const model: UpdateSessionModel = {
				feedback: formData,
				score: formData.overall.score,
				is_feedback_confirmed: true,
			};

			await sessionOperation.updateSession(sessionId!, model);
			router.push(`/educator/session-review`);
		} catch (error) {
			console.error("Error confirming feedback:", error);
		} finally {
			setConfirming(false);
		}
	};

	if (loading || userLoading) {
		return (
			<div className="space-y-6 p-6">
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
					<div className="w-full space-y-6 p-6">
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
			<EducatorProtectedRoute>
				<div className="space-y-6 p-6">
					<Button onClick={() => router.push(`/educator/session-review`)}>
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
			</EducatorProtectedRoute>
		);
	}

	return (
		<EducatorProtectedRoute>
			<div>
				<Button
					variant="outline"
					className="mb-6"
					onClick={() => router.push(`/educator/session-review`)}
				>
					<MoveLeft />
					Back
				</Button>
				<div className="flex flex-row justify-between items-center mb-6">
					<div>
						<h1 className="font-bold text-xl">
							Review generated session feedback
						</h1>
						<p className="font-light text-muted-foreground">
							Amend the AI generated feedback and scores before releasing to
							learner.
						</p>
					</div>
					<Button
						variant="default"
						disabled={confirming || sessionData?.is_feedback_confirmed}
						onClick={() => handleConfirmFeedback()}
					>
						<CheckCircle className="mr-2 h-4 w-4" />
						Confirm Feedback
					</Button>
				</div>
				<div className="w-full flex flex-col md:flex-row justify-center items-stretch gap-6">
					<div className="w-full grid md:grid-cols-3 gap-2.5">
						<Card className="md:col-span-3 bg-brand-slate-blue/5">
							<CardHeader>
								<CardTitle>
									<div className="text-2xl front-black">
										<span className="font-light">Student:</span>{" "}
										{sessionData.student.user_details.full_name}
									</div>
								</CardTitle>
								<CardDescription className="space-y-2">
									<div className="flex flex-col border px-2 py-1 rounded-lg w-full bg-brand-slate-blue/5">
										<span className="text-xs font-light">Class:</span>
										<span className="text-xs font-medium">
											{sessionData?.class?.name || "N/A"}
										</span>
									</div>
									<div className="flex font-medium text-lg items-center text-foreground">
										<CircleUserRound className="h-5 w-5 mr-2" />
										<span>{sessionData.case.patient_data.name}</span>
										<span className="font-light">
											, {sessionData.case.patient_data.age}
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
									<Textarea
										className="text-sm min-h-[100px] resize-none bg-background"
										name="summary.case_summary"
										placeholder="Enter case summary..."
										value={formData.summary.case_summary}
										onChange={handleInputChange}
									/>
								</div>
							</CardContent>
						</Card>
						<Card className="md:col-span-1 bg-brand-slate-blue/5">
							<CardHeader className="bg-brand-slate-blue p-3 rounded-t-lg text-background">
								<CardTitle className="text-lg">Performed actions</CardTitle>
								<CardDescription className="text-background text-xs">
									Review learner&apos;s actions during the session
								</CardDescription>
							</CardHeader>
							<CardContent className="pt-3">
								{!sessionData.action_log ||
								sessionData.action_log.length === 0 ? (
									<p>No actions performed during this session.</p>
								) : (
									<div className="space-y-2">
										<div className="grid grid-cols-4 gap-5 text-sm">
											<div>{getTimestamp(sessionData.created_at)}</div>
											Session start
											<Button className="col-span-2" onClick={handleReviewChat}>
												Review Chat
											</Button>
										</div>
										{sessionData.action_log.map((action, index) => (
											<div className="grid grid-cols-4 gap-5" key={index}>
												<div className="text-sm">
													{getTimestamp(action.timestamp)}
												</div>
												<div className="col-span-3">
													{getActionLogDetails(action)}
												</div>
											</div>
										))}
										<div className="grid grid-cols-4 gap-5 text-sm">
											<div>{getTimestamp(sessionData.completed_at)}</div>
											Session end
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
													<div className="flex flex-row items-center gap-1">
														<Input
															type="number"
															className="w-20 text-right bg-background text-foreground text-2xl"
															name="overall.score"
															placeholder="Score"
															value={formData.overall.score}
															onChange={handleInputChange}
															min="0"
															max="100"
														/>
														<p>%</p>
													</div>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<Textarea
												className="text-sm min-h-[100px] resize-none bg-background"
												name="overall.comment"
												placeholder="Enter overall feedback comment..."
												value={formData.overall.comment}
												onChange={handleInputChange}
											/>
										</CardContent>
									</Card>
									<Card className="border-0 shadow-none p-0">
										<CardHeader className="p-0">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2">
													<h3>Learning Point</h3>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-0 pt-2">
											<Textarea
												className="text-sm min-h-[100px] resize-none"
												name="summary.learning_point"
												placeholder="Enter learning point..."
												value={formData.summary.learning_point}
												onChange={handleInputChange}
											/>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Communication: Clarity</h3>
													<div className="flex flex-row items-center gap-1">
														<Input
															type="number"
															className="w-20 text-right bg-background text-foreground text-2xl"
															name="communication_skills.clarity.score"
															placeholder="Score"
															value={
																formData.communication_skills.clarity.score
															}
															onChange={handleInputChange}
															min="0"
															max="100"
														/>
														<p>%</p>
													</div>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<Textarea
												className="text-sm min-h-[100px] resize-none bg-background"
												name="communication_skills.clarity.comment"
												placeholder="Enter clarity feedback comment..."
												value={formData.communication_skills.clarity.comment}
												onChange={handleInputChange}
											/>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Communication: Empathy</h3>
													<div className="flex flex-row items-center gap-1">
														<Input
															type="number"
															className="w-20 text-right bg-background text-foreground text-2xl"
															name="communication_skills.empathy.score"
															placeholder="Score"
															value={
																formData.communication_skills.empathy.score
															}
															onChange={handleInputChange}
															min="0"
															max="100"
														/>
														<p>%</p>
													</div>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<Textarea
												className="text-sm min-h-[100px] resize-none bg-background"
												name="communication_skills.empathy.comment"
												placeholder="Enter empathy feedback comment..."
												value={formData.communication_skills.empathy.comment}
												onChange={handleInputChange}
											/>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Communication: Jargon</h3>
													<div className="flex flex-row items-center gap-1">
														<Input
															type="number"
															className="w-20 text-right bg-background text-foreground text-2xl"
															name="communication_skills.jargon.score"
															placeholder="Score"
															value={formData.communication_skills.jargon.score}
															onChange={handleInputChange}
															min="0"
															max="100"
														/>
														<p>%</p>
													</div>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<Textarea
												className="text-sm min-h-[100px] resize-none bg-background"
												name="communication_skills.jargon.comment"
												placeholder="Enter jargon feedback comment..."
												value={formData.communication_skills.jargon.comment}
												onChange={handleInputChange}
											/>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Clinical Skills</h3>
													<div className="flex flex-row items-center gap-1">
														<Input
															type="number"
															className="w-20 text-right bg-background text-foreground text-2xl"
															name="clinical_skills.score"
															placeholder="Score"
															value={formData.clinical_skills.score}
															onChange={handleInputChange}
															min="0"
															max="100"
														/>
														<p>%</p>
													</div>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<Textarea
												className="text-sm min-h-[100px] resize-none bg-background"
												name="clinical_skills.comment"
												placeholder="Enter clinical skills feedback comment..."
												value={formData.clinical_skills.comment}
												onChange={handleInputChange}
											/>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Investigations</h3>
													<div className="flex flex-row items-center gap-1">
														<Input
															type="number"
															className="w-20 text-right bg-background text-foreground text-2xl"
															name="investigations.score"
															placeholder="Score"
															value={formData.investigations.score}
															onChange={handleInputChange}
															min="0"
															max="100"
														/>
														<p>%</p>
													</div>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<Textarea
												className="text-sm min-h-[100px] resize-none bg-background"
												name="investigations.comment"
												placeholder="Enter investigations feedback comment..."
												value={formData.investigations.comment}
												onChange={handleInputChange}
											/>
										</CardContent>
									</Card>
									<Card>
										<CardHeader className="bg-brand-slate-blue text-background p-3 rounded-t-lg">
											<CardTitle>
												<div className="flex flex-row justify-between items-center gap-2 text-2xl">
													<h3>Documentation</h3>
													<div className="flex flex-row items-center gap-1">
														<Input
															type="number"
															className="w-20 text-right bg-background text-foreground text-2xl"
															name="documentation.score"
															placeholder="Score"
															value={formData.documentation.score}
															onChange={handleInputChange}
															min="0"
															max="100"
														/>
														<p>%</p>
													</div>
												</div>
											</CardTitle>
										</CardHeader>
										<CardContent className="p-3 bg-brand-slate-blue/5">
											<Textarea
												className="text-sm min-h-[100px] resize-none bg-background"
												name="documentation.comment"
												placeholder="Enter documentation feedback comment..."
												value={formData.documentation.comment}
												onChange={handleInputChange}
											/>
										</CardContent>
									</Card>
								</div>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>

			<ReviewChatModal
				isOpen={viewModalOpen}
				onClose={() => setViewModalOpen(false)}
				conversationLog={sessionData.conversation_log}
			/>
		</EducatorProtectedRoute>
	);
}
