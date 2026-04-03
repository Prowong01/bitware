"use client";

import { useState, useEffect } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, CheckCircle, Copy, Loader2 } from "lucide-react";
import { CaseModel, CreateCaseModel } from "@/lib/models/case-model";
import { CaseOperation } from "@/lib/operations/case-operation";
import { useUser } from "@/contexts/user-context";
import { CaseInvestigationOperation } from "@/lib/operations/case-investigation-operation";
import { CaseInvestigationModel } from "@/lib/models/case-investigation-model";

interface DuplicateCaseModalProps {
	caseId: string | null;
	isOpen: boolean;
	onClose: () => void;
	onDuplicateSuccess: () => void;
}

export function DuplicateCaseModal({
	caseId,
	isOpen,
	onClose,
	onDuplicateSuccess,
}: DuplicateCaseModalProps) {
	const { profile } = useUser();

	const [originalCase, setOriginalCase] = useState<CaseModel | null>(null);
	const [origincalCaseInvestigations, setOriginalCaseInvestigations] = useState<
		CaseInvestigationModel[]
	>([]);
	const [newCaseName, setNewCaseName] = useState("");
	const [loading, setLoading] = useState(false);
	const [duplicating, setDuplicating] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [duplicateStatus, setDuplicateStatus] = useState<{
		type: "success" | "error" | null;
		message: string;
	}>({ type: null, message: "" });

	const caseOperation = new CaseOperation();
	const caseInvestigationOperation = new CaseInvestigationOperation();

	useEffect(() => {
		if (isOpen && caseId) {
			fetchOriginalCase();
		}
	}, [isOpen, caseId]); // eslint-disable-line react-hooks/exhaustive-deps

	useEffect(() => {
		if (originalCase) {
			setNewCaseName(`${originalCase.case_name} (Copy)`);
		}
	}, [originalCase]);

	const fetchOriginalCase = async () => {
		if (!caseId) return;

		try {
			setLoading(true);
			setError(null);

			const data = await caseOperation.getCaseById(caseId);
			const investigations =
				await caseInvestigationOperation.getCaseInvestigationsByCaseId(caseId);

			setOriginalCase(data);
			setOriginalCaseInvestigations(investigations);
		} catch (err: unknown) {
			const error = err as Error;
			console.error("Error fetching original case:", error);
			setError(error.message || "Failed to load case data");
		} finally {
			setLoading(false);
		}
	};

	const handleDuplicateCase = async () => {
		if (!originalCase || !newCaseName.trim()) {
			setDuplicateStatus({ type: "error", message: "Case name is required." });
			return;
		}

		setDuplicating(true);
		setDuplicateStatus({ type: null, message: "" });

		try {
			const newSpecializedInvestigations = origincalCaseInvestigations.map(
				(ci) => ({
					investigation_id: ci.investigation.id,
					investigation_name: ci.investigation.name,
					result: ci.result,
					type: ci.investigation.type,
				})
			);

			// Create the duplicated case
			const model: CreateCaseModel = {
				case_name: newCaseName.trim(),
				case_difficulty: originalCase.case_difficulty,
				case_category: originalCase.case_category,
				visibility: originalCase.visibility,
				creator_id: profile.id,
				institution_id:
					profile.profile_institutions?.[0]?.institution_id || null,
				patient_data: originalCase.patient_data,
				current_medications: originalCase.current_medications,
				documentations: originalCase.documentations,
				specialized_investigations: newSpecializedInvestigations,
				feedback_prompt: originalCase.feedback_prompt,
				bleep_message: originalCase.bleep_message,
				assignments: 0, // Reset assignments count for new case
				recommended_max_attempt: originalCase.recommended_max_attempt,
				recommended_max_duration: originalCase.recommended_max_duration,
				examinations: originalCase.examinations || [],
			};

			await caseOperation.createCase(model);

			setDuplicateStatus({
				type: "success",
				message: "Case duplicated successfully!",
			});
			setTimeout(() => {
				onDuplicateSuccess();
				onClose();
			}, 1500);
		} catch (err: unknown) {
			const error = err as Error;
			console.error("Error duplicating case:", error);
			setDuplicateStatus({
				type: "error",
				message: error.message || "Failed to duplicate case",
			});
		} finally {
			setDuplicating(false);
		}
	};

	const handleClose = () => {
		setNewCaseName("");
		setOriginalCase(null);
		setError(null);
		setDuplicateStatus({ type: null, message: "" });
		onClose();
	};

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="max-w-md">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<Copy className="h-5 w-5" />
						Duplicate Case
					</DialogTitle>
				</DialogHeader>

				<div className="space-y-4">
					{loading && (
						<div className="flex items-center justify-center py-8">
							<Loader2 className="h-6 w-6 animate-spin mr-2" />
							<span>Loading case data...</span>
						</div>
					)}

					{error && (
						<div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
							<AlertCircle className="h-5 w-5" />
							<span>Error: {error}</span>
						</div>
					)}

					{!loading && !error && originalCase && (
						<>
							<div className="space-y-2">
								<p className="text-sm text-muted-foreground">
									You are about to create a duplicate of:
								</p>
								<div className="p-3 bg-slate-50 rounded-lg">
									<div className="font-medium">{originalCase.case_name}</div>
									<div className="text-sm text-muted-foreground">
										{originalCase.case_category && (
											<span className="capitalize">
												{originalCase.case_category}
											</span>
										)}
										{originalCase.case_category &&
											originalCase.case_difficulty &&
											" • "}
										{originalCase.case_difficulty && (
											<span className="capitalize">
												{originalCase.case_difficulty}
											</span>
										)}
									</div>
								</div>
							</div>

							<div className="space-y-2">
								<Label htmlFor="new-case-name">New Case Name *</Label>
								<Input
									id="new-case-name"
									value={newCaseName}
									onChange={(e) => setNewCaseName(e.target.value)}
									placeholder="Enter name for the duplicated case"
									disabled={duplicating}
								/>
							</div>

							<div className="text-xs text-muted-foreground">
								<p>The following will be copied:</p>
								<ul className="list-disc list-inside mt-1 space-y-1">
									<li>All patient information and vital signs</li>
									<li>Current medications</li>
									<li>Case difficulty and category</li>
									<li>Feedback criteria prompt</li>
									<li>Ward nurse bleep message</li>
								</ul>
								<p className="mt-2 font-medium">
									Note: Assignment history will not be copied.
								</p>
							</div>

							{duplicateStatus.type && (
								<div
									className={`flex items-center gap-2 p-3 rounded-lg ${
										duplicateStatus.type === "success"
											? "bg-green-50 border border-green-200 text-green-700"
											: "bg-red-50 border border-red-200 text-red-700"
									}`}
								>
									{duplicateStatus.type === "success" ? (
										<CheckCircle className="h-5 w-5" />
									) : (
										<AlertCircle className="h-5 w-5" />
									)}
									<span>{duplicateStatus.message}</span>
								</div>
							)}
						</>
					)}
				</div>

				<DialogFooter>
					<Button
						variant="outline"
						onClick={handleClose}
						disabled={duplicating}
					>
						Cancel
					</Button>
					<Button
						onClick={handleDuplicateCase}
						disabled={duplicating || loading || !newCaseName.trim()}
					>
						{duplicating ? (
							<>
								<Loader2 className="h-4 w-4 mr-2 animate-spin" />
								Duplicating...
							</>
						) : (
							<>
								<Copy className="h-4 w-4 mr-2" />
								Duplicate Case
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
