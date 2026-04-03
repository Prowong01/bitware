"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useUser } from "@/contexts/user-context";
import { cn } from "@/lib/utils/format-helper";
import { CaseListingRequestModel } from "@/lib/models/case-model";
import { CaseVisibility, SortOrder } from "@/lib/models/enum";
import { CaseOperation } from "@/lib/operations/case-operation";
import { CreateCaseAssignmentModel } from "@/lib/models/case-assignment-model";
import { CaseAssignmentOperation } from "@/lib/operations/case-assignment-operation";

interface AssignCaseModalProps {
	isOpen: boolean;
	onClose: () => void;
	classId: string;
	className: string;
	onAssignmentSuccess?: () => void;
}

interface Case {
	id: string;
	case_name: string;
	assignments?: number;
}

export default function AssignCaseModal({
	isOpen,
	onClose,
	classId,
	className,
	onAssignmentSuccess,
}: AssignCaseModalProps) {
	const { profile } = useUser();
	const [cases, setCases] = useState<Case[]>([]);
	const [loadingCases, setLoadingCases] = useState(false);
	const [casesError, setCasesError] = useState<string | null>(null);
	const [selectedCase, setSelectedCase] = useState<string>("");
	const [dueDate, setDueDate] = useState<Date>();
	const [maxAttempts, setMaxAttempts] = useState<string>("1");
	const [maxDuration, setMaxDuration] = useState<string>("60");
	const [isReviewSkipped, setIsReviewSkipped] = useState<boolean>(false);
	const [assigningCase, setAssigningCase] = useState(false);
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);

	const caseOperation = new CaseOperation();
	const caseAssignmentOperation = new CaseAssignmentOperation();

	// Fetch cases created by the current educator and check which are already assigned
	useEffect(() => {
		if (!isOpen || !profile?.id) return;

		const fetchCases = async () => {
			setLoadingCases(true);
			setCasesError(null);

			try {
				// Get all cases created by this educator
				const caseModel: CaseListingRequestModel = {
					sortBy: "created_at",
					sortOrder: SortOrder.DESC,
					difficulty: null,
					visibility: [CaseVisibility.INSTITUTION],
					category: null,
					creator_id: profile.id,
					institution_id: null,
					status: null,
					search: null,
					skip: null,
					take: null,
				};

				const result = await caseOperation.getCases(caseModel);

				setCases(result.data || []);
			} catch (error) {
				console.error("Error fetching cases:", error);
				setCasesError(
					error instanceof Error ? error.message : "Failed to fetch cases"
				);
			} finally {
				setLoadingCases(false);
			}
		};

		fetchCases();
	}, [isOpen, profile?.id, classId]);

	const handleDateSelect = (date: Date | undefined) => {
		setDueDate(date);
		setIsCalendarOpen(false); // Close the calendar when a date is selected
	};

	const handleClose = () => {
		// Reset all form state when closing
		setSelectedCase("");
		setDueDate(undefined);
		setMaxAttempts("1");
		setMaxDuration("60");
		setIsReviewSkipped(false);
		setIsCalendarOpen(false);
		onClose();
	};

	const handleAssignCase = async () => {
		if (!selectedCase || !dueDate || !profile?.id) {
			alert("Please select a case and a due date.");
			return;
		}

		setAssigningCase(true);

		try {
			const model: CreateCaseAssignmentModel = {
				case_id: selectedCase,
				class_id: classId,
				assigned_by: profile.id,
				due_date: dueDate.toISOString(),
				max_attempts: Number.parseInt(maxAttempts, 10),
				max_duration: Number.parseInt(maxDuration, 10),
				is_review_skipped: isReviewSkipped,
			};

			await caseAssignmentOperation.createCaseAssignment(model);

			// Success - close modal immediately, then refresh parent data
			onClose();

			// Reset form state immediately
			setSelectedCase("");
			setDueDate(undefined);
			setMaxAttempts("1");
			setMaxDuration("60");
			setIsCalendarOpen(false);

			// Refresh parent data after a short delay to ensure modal is fully closed
			setTimeout(() => {
				if (onAssignmentSuccess) {
					onAssignmentSuccess();
				}
			}, 100);
		} catch (error) {
			console.error("Error assigning case:", error);

			let errorMessage = "Unknown error";
			if (error && typeof error === "object") {
				if ("message" in error && typeof error.message === "string") {
					// Check for specific error types
					if (error.message.includes("User does not have permission")) {
						errorMessage =
							"You do not have permission to assign this case to this class.";
					} else {
						errorMessage = error.message;
					}
				} else if ("error" in error && typeof error.error === "string") {
					errorMessage = error.error;
				} else {
					errorMessage = JSON.stringify(error);
				}
			} else if (typeof error === "string") {
				errorMessage = error;
			}

			alert(`Failed to assign case: ${errorMessage}`);
		} finally {
			setAssigningCase(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Assign Case to {className}</DialogTitle>
					<DialogDescription>
						Select a case from your library and set the assignment parameters.
					</DialogDescription>
				</DialogHeader>
				<div className="grid gap-6 py-4">
					<div className="grid grid-cols-4 items-center gap-4">
						<Label htmlFor="case-select" className="text-right">
							Case
						</Label>
						<Select
							value={selectedCase}
							onValueChange={setSelectedCase}
							disabled={loadingCases}
						>
							<SelectTrigger
								id="case-select"
								className="w-full col-span-3 overflow-hidden"
							>
								<SelectValue
									placeholder={
										loadingCases
											? "Loading cases..."
											: casesError
											? "Error loading cases"
											: cases.length === 0
											? "No cases available"
											: "Select a case"
									}
								/>
							</SelectTrigger>
							<SelectContent className="max-h-[300px] overflow-y-auto">
								{cases.map((c) => (
									<SelectItem key={c.id} value={c.id}>
										{c.case_name}
										{c.assignments && c.assignments > 0
											? ` (${c.assignments} assignment${
													c.assignments > 1 ? "s" : ""
											  })`
											: "(no assignments)"}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					{casesError && (
						<div className="text-sm text-red-600 col-span-4">
							Error loading cases: {casesError}
						</div>
					)}
					<div className="grid grid-cols-4 items-center gap-4">
						<Label htmlFor="due-date" className="text-right">
							Due Date
						</Label>
						<Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
							<PopoverTrigger asChild>
								<Button
									variant={"outline"}
									className={cn(
										"col-span-3 justify-start text-left font-normal",
										!dueDate && "text-muted-foreground"
									)}
								>
									<CalendarIcon className="mr-2 h-4 w-4" />
									{dueDate ? format(dueDate, "PPP") : <span>Pick a date</span>}
								</Button>
							</PopoverTrigger>
							<PopoverContent className="w-auto p-0">
								<Calendar
									mode="single"
									selected={dueDate}
									onSelect={handleDateSelect}
									initialFocus
									disabled={(date) =>
										date < new Date(new Date().setHours(0, 0, 0, 0))
									}
								/>
							</PopoverContent>
						</Popover>
					</div>
					<div className="grid grid-cols-4 items-center gap-4">
						<Label htmlFor="max-attempts" className="text-right">
							Max Attempts
						</Label>
						<Input
							id="max-attempts"
							type="number"
							min="1"
							className="col-span-3"
							value={maxAttempts}
							onChange={(e) => setMaxAttempts(e.target.value)}
						/>
					</div>
					<div className="grid grid-cols-4 items-center gap-4">
						<Label htmlFor="max-duration" className="text-right">
							Duration (min)
						</Label>
						<Input
							id="max-duration"
							type="number"
							min="1"
							placeholder="e.g., 60"
							className="col-span-3"
							value={maxDuration}
							onChange={(e) => setMaxDuration(e.target.value)}
						/>
					</div>
					<div className="grid grid-cols-4 items-center gap-4">
						<Label htmlFor="skip-review" className="text-right">
							Skip Review
						</Label>
						<div className="col-span-3 flex items-center space-x-2">
							<Checkbox
								id="skip-review"
								checked={isReviewSkipped}
								onCheckedChange={(checked) =>
									setIsReviewSkipped(checked as boolean)
								}
							/>
							<label
								htmlFor="skip-review"
								className="text-sm text-muted-foreground"
							>
								Skip educator review of AI-generated feedback and immediately release feedback to students.
							</label>
						</div>
					</div>
				</div>
				<DialogFooter>
					<Button
						variant="outline"
						onClick={handleClose}
						disabled={assigningCase}
					>
						Cancel
					</Button>
					<Button
						onClick={handleAssignCase}
						disabled={
							!selectedCase || !dueDate || assigningCase || loadingCases
						}
					>
						{assigningCase ? "Assigning..." : "Assign Case"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
