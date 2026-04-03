import { PublicCaseModel } from "@/lib/models/case-model";
import { CaseDifficulty, CaseCategory } from "@/lib/models/enum";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { AlertTriangle, Bell, CircleUserRound, Clock, Play, Target } from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { getCategoryColor, getDifficultyDotColor, getDifficultyLevel } from "@/lib/utils/ui-helper";

interface StartPublicCaseConfirmationProps {
	isOpen: boolean;
	onClose: () => void;
	onConfirm: () => void;
	case_data: PublicCaseModel;
}

export function StartPublicCaseConfirmation({
	isOpen,
	onClose,
	onConfirm,
	case_data,
}: StartPublicCaseConfirmationProps) {
	
	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="sm:max-w-[600px]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						{/*<Target className="h-5 w-5" />
						Case overview*/}
					</DialogTitle>
					{/*<DialogDescription>
						Start this case simulation. This will count as one of your attempts.
					</DialogDescription>*/}
				</DialogHeader>

				<div className="space-y-4">
					{/* Case Information */}
					<div className="bg-muted/50 p-4 rounded-lg space-y-3">
						<div className="flex items-start justify-between">
							<div className="flex flex-row text-2xl items-center">
								<CircleUserRound className="w-10 h-10 mr-2 stroke-1" />
								<span className="font-bold flex-col">
									{case_data.patient_name || "Unnamed Patient"}
								</span>
								<span className="font-light">
									, {case_data.patient_age || "N/A"}
								</span>
							</div>
							{/* difficulty + category */}
							<div className="flex flex-col items-end gap-2">
								<span
									className={`text-xs rounded-xl px-2 py-1 border capitalize ${getCategoryColor(
										case_data.case_category
									)}`}
								>
									{case_data.case_category}
								</span>
								<div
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
								</div>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
							<div className="flex items-center gap-2">
								<Clock className="h-4 w-4" />
								<span>{case_data.recommended_max_duration} minutes</span>
							</div>
							<div>
								Attempt(s): {case_data.student_attempts + 1}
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
										• This will count as attempt{" "}
										{case_data.student_attempts + 1}{" "}
									</li>
									<li>
										• Time limit: {case_data.recommended_max_duration} minutes
									</li>
									<li>• Progress is automatically saved during the session</li>
									<li>
										• The session will be submitted when you complete or exit
									</li>
								</ul>
							</div>
						</div>
					</div>*/}
				</div>

				<DialogFooter>
					<Button variant="outline" onClick={onClose}>
						Cancel
					</Button>
					<Button onClick={onConfirm}><Play className="h-4 w-4 mr-2" />Start Case</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
