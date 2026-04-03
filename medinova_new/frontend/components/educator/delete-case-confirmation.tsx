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
import {
	AlertTriangle,
	Trash2,
	Loader2,
	AlertCircle,
	CheckCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { CaseOperation } from "@/lib/operations/case-operation";

interface DeleteCaseConfirmationProps {
	caseId: string | null;
	caseName: string | null;
	isOpen: boolean;
	onClose: () => void;
	onDeleteSuccess: () => void;
}

interface CaseDetails {
	case_name: string;
	assignments: number;
}

export function DeleteCaseConfirmation({
	caseId,
	isOpen,
	onClose,
	onDeleteSuccess,
}: DeleteCaseConfirmationProps) {
	const [caseDetails, setCaseDetails] = useState<CaseDetails | null>(null);
	const [loading, setLoading] = useState(false);
	const [deleting, setDeleting] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [deleteStatus, setDeleteStatus] = useState<{
		type: "success" | "error" | null;
		message: string;
	}>({ type: null, message: "" });

	const caseOperation = new CaseOperation();

	useEffect(() => {
		if (isOpen && caseId) {
			fetchCaseDetails();
		}
	}, [isOpen, caseId]); // eslint-disable-line react-hooks/exhaustive-deps

	const fetchCaseDetails = async () => {
		if (!caseId) return;

		try {
			setLoading(true);
			setError(null);

			const supabase = createClient();

			// Get case details and count active assignments
			const [caseResponse, assignmentResponse] = await Promise.all([
				supabase.from("cases").select("case_name").eq("id", caseId).single(),
				supabase
					.from("case_assignments")
					.select("id", { count: "exact" })
					.eq("case_id", caseId),
			]);

			if (caseResponse.error) {
				throw caseResponse.error;
			}

			if (assignmentResponse.error) {
				throw assignmentResponse.error;
			}

			setCaseDetails({
				case_name: caseResponse.data.case_name,
				assignments: assignmentResponse.count || 0,
			});
		} catch (err: unknown) {
			const error = err as Error;
			console.error("Error fetching case details:", error);
			setError(error.message || "Failed to load case details");
		} finally {
			setLoading(false);
		}
	};

	const handleDeleteCase = async () => {
		if (!caseId || !caseDetails) return;

		// Prevent deletion if there are active assignments
		if (caseDetails.assignments > 0) {
			setDeleteStatus({
				type: "error",
				message: `Cannot delete case with ${caseDetails.assignments} active assignment(s). Please remove all assignments first.`,
			});
			return;
		}

		setDeleting(true);
		setDeleteStatus({ type: null, message: "" });

		try {
			const supabase = createClient();

			// Double-check assignments before deletion (race condition protection)
			const { count: finalassignments, error: countError } = await supabase
				.from("case_assignments")
				.select("id", { count: "exact" })
				.eq("case_id", caseId);

			if (countError) {
				throw countError;
			}

			if (finalassignments && finalassignments > 0) {
				setDeleteStatus({
					type: "error",
					message: `Cannot delete case. ${finalassignments} assignment(s) were found. Please remove all assignments first.`,
				});
				return;
			}

			// Proceed with deletion
			await caseOperation.deleteCase(caseId);

			setDeleteStatus({
				type: "success",
				message: "Case deleted successfully!",
			});
			setTimeout(() => {
				onDeleteSuccess();
				onClose();
			}, 1500);
		} catch (err: unknown) {
			const error = err as Error;
			console.error("Error deleting case:", error);
			setDeleteStatus({
				type: "error",
				message: error.message || "Failed to delete case",
			});
		} finally {
			setDeleting(false);
		}
	};

	const handleClose = () => {
		setCaseDetails(null);
		setError(null);
		setDeleteStatus({ type: null, message: "" });
		onClose();
	};

	const canDelete = caseDetails && caseDetails.assignments === 0;

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="max-w-md">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2 text-red-600">
						<AlertTriangle className="h-5 w-5" />
						Delete Case
					</DialogTitle>
				</DialogHeader>

				<div className="space-y-4">
					{loading && (
						<div className="flex items-center justify-center py-8">
							<Loader2 className="h-6 w-6 animate-spin mr-2" />
							<span>Loading case details...</span>
						</div>
					)}

					{error && (
						<div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
							<AlertCircle className="h-5 w-5" />
							<span>Error: {error}</span>
						</div>
					)}

					{!loading && !error && caseDetails && (
						<>
							<div className="space-y-3">
								<p className="text-sm">
									Are you sure you want to delete this case? This action cannot
									be undone.
								</p>

								<div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
									<div className="font-medium text-slate-900">
										{caseDetails.case_name}
									</div>
									<div className="text-sm text-slate-600 mt-1">
										Active assignments:{" "}
										<span className="font-medium">
											{caseDetails.assignments}
										</span>
									</div>
								</div>

								{caseDetails.assignments > 0 ? (
									<div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
										<AlertTriangle className="h-5 w-5 mt-0.5 flex-shrink-0" />
										<div className="space-y-1">
											<div className="font-medium">Cannot Delete Case</div>
											<div className="text-sm">
												This case has {caseDetails.assignments} active
												assignment(s). You must remove all assignments before
												deleting the case.
											</div>
											<div className="text-xs mt-2">
												To remove assignments, go to Class Management and
												unassign this case from all classes.
											</div>
										</div>
									</div>
								) : (
									<div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700">
										<AlertTriangle className="h-5 w-5 mt-0.5 flex-shrink-0" />
										<div className="space-y-1">
											<div className="font-medium">Warning</div>
											<div className="text-sm">
												Deleting this case will permanently remove:
											</div>
											<ul className="text-xs list-disc list-inside space-y-1 mt-2">
												<li>All patient information and case details</li>
												<li>All feedback criteria and prompts</li>
												<li>Any completed student sessions for this case</li>
											</ul>
										</div>
									</div>
								)}
							</div>

							{deleteStatus.type && (
								<div
									className={`flex items-center gap-2 p-3 rounded-lg ${
										deleteStatus.type === "success"
											? "bg-green-50 border border-green-200 text-green-700"
											: "bg-red-50 border border-red-200 text-red-700"
									}`}
								>
									{deleteStatus.type === "success" ? (
										<CheckCircle className="h-5 w-5" />
									) : (
										<AlertCircle className="h-5 w-5" />
									)}
									<span>{deleteStatus.message}</span>
								</div>
							)}
						</>
					)}
				</div>

				<DialogFooter>
					<Button variant="outline" onClick={handleClose} disabled={deleting}>
						Cancel
					</Button>
					<Button
						variant="destructive"
						onClick={handleDeleteCase}
						disabled={deleting || loading || !canDelete}
					>
						{deleting ? (
							<>
								<Loader2 className="h-4 w-4 mr-2 animate-spin" />
								Deleting...
							</>
						) : (
							<>
								<Trash2 className="h-4 w-4 mr-2" />
								Delete Case
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
