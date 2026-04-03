import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	Clock,
	AlertTriangle,
	Target,
	Calendar,
	User,
	Bell,
	CircleUserRound,
	BadgeCheck,
	Play,
} from "lucide-react";
import { StudentAssignedCase } from "@/lib/models/case-assignment-model";
import { CaseAssignmentStatus, CaseDifficulty } from "@/lib/models/enum";
import { getCategoryColor, getDifficultyDotColor, getDifficultyLevel } from "@/lib/utils/ui-helper";

interface StartCaseConfirmationProps {
	isOpen: boolean;
	onClose: () => void;
	onConfirm: () => void;
	case_data: StudentAssignedCase;
}

export function StartCaseConfirmation({
	isOpen,
	onClose,
	onConfirm,
	case_data,
}: StartCaseConfirmationProps) {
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

	const formatDueDate = (case_: typeof case_data) => {
		if (case_.is_overdue) {
			return `Overdue by ${Math.abs(case_.days_until_due)} day(s)`;
		}
		if (case_.days_until_due === 0) {
			return "Due Today";
		}
		if (case_.days_until_due === 1) {
			return "Due Tomorrow";
		}
		return `Due in ${case_.days_until_due} day(s)`;
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="sm:max-w-[600px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						{/*<Target className="h-5 w-5" />
						{case_data.completion_status === CaseAssignmentStatus.IN_PROGRESS
							? "Continue Case?"
							: "Start Case?"}*/}
					</DialogTitle>
					<DialogDescription>
						{/*case_data.completion_status === CaseAssignmentStatus.IN_PROGRESS
							? "Continue working on this case simulation. Your progress will be saved."
							: "Start this case simulation. This will count as one of your attempts."*/}
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-4">
					{/* Case Information */}
					<div className="bg-muted/50 p-4 rounded-lg space-y-3">
						<div className="flex items-start justify-between">
							<div className="flex flex-row text-2xl items-center">
								<CircleUserRound className="w-10 h-10 mr-2 stroke-1" />
								<div className="flex flex-col">
									<div className="flex flex-row">
										<span className="font-bold flex-col">
											{case_data.patient_data.name || "Unnamed Patient"}
										</span>
										<span className="font-light">
											, {case_data.patient_data.age || "N/A"}
										</span>
									</div>
									<p className="text-xs font-light">Hospital number: <span className="font-medium">{case_data.patient_data.hospital_number || "######"}</span></p>
								</div>
							</div>
							<div className="flex flex-col items-end gap-2">
								<span
									className={`text-xs rounded-xl px-2 py-1 border capitalize ${getCategoryColor(
										case_data.case_category
									)}`}
								>
									{case_data.case_category}
								</span>
								{/*<div
									className="text-muted-foreground flex items-center gap-1 text-xs border rounded-lg py-1 px-2 w-fit"
									aria-label={`Difficulty: ${case_data.case_difficulty || "Unknown"}`}
								>
									Difficulty:&nbsp;
									{Array.from({ length: 3 }).map((_, i) => {
										const level = getDifficultyLevel(case_data.case_difficulty || "Unknown");
										const filled = i < level;
										const colorClass = filled ? getDifficultyDotColor(case_data.case_difficulty) : "border border-gray-300 bg-transparent";
										return (
											<span
												key={i}
												className={`${colorClass} w-2 h-2 rounded-full`}
											/>
										);
									})}
								</div>*/}
							</div>
						</div>
						<div className="flex flex-col border px-2 py-1 rounded-lg w-full bg-brand-slate-blue/5">
							<span className="text-xs font-light">Class:</span>
							<span className="text-xs font-medium">{case_data.class_name}</span>
						</div>

						<div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
							<div className="flex items-center gap-2">
								<BadgeCheck className="h-4 w-4 text-muted-foreground" />
								<span>{case_data.instructor_name}</span>
							</div>
							<div className="flex items-center gap-2">
								<Calendar className="h-4 w-4 text-muted-foreground" />
								<span>{formatDueDate(case_data)}</span>
							</div>
							<div className="flex items-center gap-2">
								<Clock className="h-4 w-4 text-muted-foreground" />
								<span>{case_data.max_duration} minutes</span>
							</div>

							<div className="flex items-center gap-2">
								<span>
									Attempt: {case_data.attempts_made + 1}/{case_data.max_attempts}
								</span>
							</div>
						</div>
					</div>

					{/* Bleep Message */}
					<div className="bg-brand-slate-blue/10 border border-brand-slate-blue p-4 rounded-lg">
						<div className="flex items-start gap-3">
							<Bell className="h-5 w-5 text-brand-slate-blue mt-0.5" />
							<div className="space-y-2 flex-1">
								<h4 className="font-medium text-brand-slate-blue">Prompt</h4>
								<p className="text-sm text-brand-slate-blue whitespace-pre-wrap">
									{case_data.bleep_message &&
										case_data.bleep_message.trim() !== "" &&
										case_data.bleep_message !== "NULL"
										? case_data.bleep_message
										: "No message from ward nurse."}
								</p>
							</div>
						</div>
					</div>

					{/* Attempt Information */}
					{/*<div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
						<div className="flex items-start gap-3">
							<AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
							<div className="space-y-2">
								<h4 className="font-medium text-amber-800">
									Important Information
								</h4>
								<ul className="text-sm text-amber-700 space-y-1">
									<li>
										• This will count as attempt {case_data.attempts_made + 1}{" "}
										of {case_data.max_attempts}
									</li>
									<li>
										• You have {case_data.remaining_attempts} remaining attempts
										after this
									</li>
									<li>• Time limit: {case_data.max_duration} minutes</li>
									<li>• Progress is automatically saved during the session</li>
									<li>
										• The session will be submitted when you complete or exit
									</li>
								</ul>
							</div>
						</div>
					</div>*/}

					{/* Warning for overdue cases */}
					{case_data.is_overdue && (
						<div className="bg-red-50 border border-red-200 p-4 rounded-lg">
							<div className="flex items-start gap-3">
								<AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
								<div className="space-y-2">
									<h4 className="font-medium text-red-800">Case Overdue</h4>
									<p className="text-sm text-red-700">
										This case is overdue by {Math.abs(case_data.days_until_due)}{" "}
										day(s). Please complete it as soon as possible.
									</p>
								</div>
							</div>
						</div>
					)}

					{/* Last attempt warning */}
					{case_data.max_attempts > 1 && case_data.remaining_attempts <= 1 && (
						<div className="bg-orange-50 border border-orange-200 p-4 rounded-lg">
							<div className="flex items-start gap-3">
								<AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
								<div className="space-y-2">
									<h4 className="font-medium text-orange-800">Final attempt</h4>
									{/*<p className="text-sm text-orange-700">
										This is your final attempt for this case. Make sure
										you&apos;re ready to complete it.
									</p>*/}
								</div>
							</div>
						</div>
					)}
				</div>

				<DialogFooter>
					<Button variant="outline" onClick={onClose}>
						Cancel
					</Button>
					<Button onClick={onConfirm} disabled={!case_data.can_start}>
						<Play className="h-4 w-4 mr-2" />Start Case
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
