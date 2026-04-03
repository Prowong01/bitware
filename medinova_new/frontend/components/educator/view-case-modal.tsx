"use client";

import { useState, useEffect } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
	Calendar,
	User,
	Clock,
	BookOpen,
	Stethoscope,
	Pill,
	Computer,
	Bell,
	TestTube,
	Files,
	PillBottle,
	CircleUserRound,
} from "lucide-react";
import { CaseModel, Documentation, Medication } from "@/lib/models/case-model";
import { CaseOperation } from "@/lib/operations/case-operation";
import { CaseDifficulty, InvestigationType } from "@/lib/models/enum";
import { formatDate } from "@/lib/utils/format-helper";
import { CaseInvestigationModel } from "@/lib/models/case-investigation-model";
import { CaseInvestigationOperation } from "@/lib/operations/case-investigation-operation";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../ui/table";
import { BloodTestResult } from "@/lib/models/investigation-model";
import {
	formatCategory,
	getCategoryColor,
	getDifficultyDotColor,
	getDifficultyLevel,
} from "@/lib/utils/ui-helper";

interface ViewCaseModalProps {
	caseId: string | null;
	isOpen: boolean;
	onClose: () => void;
}

export function ViewCaseModal({ caseId, isOpen, onClose }: ViewCaseModalProps) {
	const [caseDetails, setCaseDetails] = useState<CaseModel | null>(null);
	const [caseInvestigations, setCaseInvestigations] = useState<
		CaseInvestigationModel[]
	>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const caseOperation = new CaseOperation();
	const caseInvestigationOperation = new CaseInvestigationOperation();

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

			const result = await caseOperation.getCaseById(caseId);
			const investigations =
				await caseInvestigationOperation.getCaseInvestigationsByCaseId(caseId);

			setCaseDetails(result);
			setCaseInvestigations(investigations);
		} catch (err: unknown) {
			const error = err as Error;
			console.error("Error fetching case details:", error);
			setError(error.message || "Failed to load case details");
		} finally {
			setLoading(false);
		}
	};

	const getDifficultyColor = (difficulty: CaseDifficulty) => {
		switch (difficulty) {
			case CaseDifficulty.BEGINNER:
				return "bg-green-100 text-green-800 hover:bg-green-200";
			case CaseDifficulty.INTERMEDIATE:
				return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
			case CaseDifficulty.ADVANCED:
				return "bg-red-100 text-red-800 hover:bg-red-200";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-4xl max-h-[90vh]">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<BookOpen className="h-5 w-5" />
						Case Details
					</DialogTitle>
				</DialogHeader>

				<ScrollArea className="max-h-[75vh]">
					{loading && (
						<div className="flex items-center justify-center py-8">
							<div className="text-muted-foreground">
								Loading case details...
							</div>
						</div>
					)}

					{error && (
						<div className="flex items-center justify-center py-8">
							<div className="text-red-500">Error: {error}</div>
						</div>
					)}

					{caseDetails && (
						<div className="space-y-6">
							{/* Header Information */}
							<div className="space-y-4">
								<div>
									<h2 className="text-2xl font-bold">
										{caseDetails.case_name}
									</h2>
									<div className="flex items-center gap-4 mt-2">
										<div
											className="text-muted-foreground flex items-center gap-1 text-xs border rounded-lg py-1 px-2 w-fit"
											aria-label={`Difficulty: ${
												caseDetails.case_difficulty || "Unknown"
											}`}
										>
											Difficulty:&nbsp;
											{Array.from({ length: 3 }).map((_, i) => {
												const level = getDifficultyLevel(
													caseDetails.case_difficulty || "Unknown"
												);
												const filled = i < level;
												const colorClass = filled
													? getDifficultyDotColor(caseDetails.case_difficulty)
													: "border border-gray-300 bg-transparent";
												return (
													<span
														key={i}
														className={`${colorClass} w-2 h-2 rounded-full`}
													/>
												);
											})}
										</div>
										{caseDetails.case_category && (
											<div
												className={`${getCategoryColor(
													caseDetails.case_category
												)} rounded-xl border w-fit px-2 text-sm`}
											>
												{formatCategory(caseDetails.case_category)}
											</div>
										)}
										<Badge variant="outline">
											{caseDetails.visibility.charAt(0).toUpperCase() +
												caseDetails.visibility.slice(1)}
										</Badge>
									</div>
								</div>

								{/* Meta Information */}
								<div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
									<div className="flex items-center gap-2">
										<User className="h-4 w-4" />
										<span>
											Created by:{" "}
											{caseDetails.creator?.user_details?.full_name ||
												caseDetails.creator?.user_details?.email ||
												"Unknown"}
										</span>
									</div>
									<div className="flex items-center gap-2">
										<BookOpen className="h-4 w-4" />
										<span>Assignments: {caseDetails.assignments || 0}</span>
									</div>
									<div className="flex items-center gap-2">
										<Calendar className="h-4 w-4" />
										<span>Created: {formatDate(caseDetails.created_at)}</span>
									</div>
									<div className="flex items-center gap-2">
										<Clock className="h-4 w-4" />
										<span>Updated: {formatDate(caseDetails.updated_at)}</span>
									</div>
								</div>
							</div>

							<Separator />

							{/* Patient Information */}
							{caseDetails.patient_data && (
								<div className="space-y-3">
									<div className="flex items-center gap-2">
										<CircleUserRound className="h-5 w-5" />
										<h3 className="text-lg font-semibold">
											Patient information
										</h3>
									</div>
									<div className="bg-slate-50 p-4 rounded-lg">
										<div className="grid grid-cols-2 gap-4">
											{caseDetails.patient_data.name && (
												<div>
													<span className="font-medium">Name:</span>{" "}
													{caseDetails.patient_data.name}
												</div>
											)}
											{caseDetails.patient_data.age && (
												<div>
													<span className="font-medium">Age:</span>{" "}
													{caseDetails.patient_data.age}
												</div>
											)}
											{caseDetails.patient_data.gender && (
												<div>
													<span className="font-medium">Gender:</span>{" "}
													{caseDetails.patient_data.gender}
												</div>
											)}
											{caseDetails.patient_data.chief_complaint && (
												<div className="col-span-2">
													<span className="font-medium">Chief Complaint:</span>{" "}
													{caseDetails.patient_data.chief_complaint}
												</div>
											)}
										</div>

										{/* Vital Signs */}
										{caseDetails.patient_data.vital_signs && (
											<div className="mt-4">
												<h4 className="font-medium mb-2">Vital Signs</h4>
												<div className="grid grid-cols-2 gap-2 text-sm">
													{Object.entries(
														caseDetails.patient_data.vital_signs
													).map(([key, value]) => (
														<div key={key}>
															<span className="font-medium capitalize">
																{key.replace(/([A-Z])/g, " $1")}:
															</span>{" "}
															{String(value)}
														</div>
													))}
												</div>
											</div>
										)}
									</div>
								</div>
							)}

							{/* Current Medications */}
							{caseDetails.current_medications &&
								Array.isArray(caseDetails.current_medications) &&
								caseDetails.current_medications.length > 0 && (
									<div className="space-y-3">
										<div className="flex items-center gap-2">
											<PillBottle className="h-5 w-5" />
											<h3 className="text-lg font-semibold">
												Current medications
											</h3>
										</div>
										<div className="bg-slate-50 p-4 rounded-lg">
											<div className="space-y-3">
												{caseDetails.current_medications.map(
													(medication: Medication, index: number) => (
														<div
															key={index}
															className="border-l-2 border-blue-200 pl-3"
														>
															<div className="font-medium">
																{(medication.name as string) ||
																	"Unknown medication"}
															</div>
															<div className="text-sm text-muted-foreground grid grid-cols-2 gap-2">
																<span>
																	<span className="font-semibold">Dosage:</span>{" "}
																	{(medication.dosage as string) ||
																		"Not specified"}
																</span>
																<span>
																	<span className="font-semibold">
																		Frequency:
																	</span>{" "}
																	{(medication.frequency as string) ||
																		"Not specified"}
																</span>
																<span>
																	<span className="font-semibold">Route:</span>{" "}
																	{(medication.route as string) ||
																		"Not specified"}
																</span>
																<span>
																	<span className="font-semibold">
																		Duration:
																	</span>{" "}
																	{(medication.duration as string) ||
																		"Not specified"}
																</span>
																<span className="col-span-2">
																	<span className="font-semibold">
																		Special Instructions:
																	</span>{" "}
																	{(medication.instructions as string) ||
																		"Not specified"}
																</span>
																<span className="col-span-2">
																	<span className="font-semibold">PRN:</span>{" "}
																	{(medication.prn as boolean) ? "Yes" : "No"}
																</span>
															</div>
														</div>
													)
												)}
											</div>
										</div>
									</div>
								)}

							{/* Current Documentations */}
							{caseDetails.documentations &&
								Array.isArray(caseDetails.documentations) &&
								caseDetails.documentations.length > 0 && (
									<div className="space-y-3">
										<div className="flex items-center gap-2">
											<Files className="h-5 w-5" />
											<h3 className="text-lg font-semibold">Documentations</h3>
										</div>
										<div className="bg-slate-50 p-4 rounded-lg">
											<div className="space-y-3">
												{caseDetails.documentations.map(
													(documentation: Documentation, index: number) => (
														<div
															key={index}
															className="border-l-2 border-blue-200 pl-3"
														>
															<div className="font-medium">
																{(documentation.type as string) ||
																	"Unknown documentation"}
															</div>
															<div className="text-sm text-muted-foreground grid grid-cols-2 gap-2">
																<span>
																	Title:{" "}
																	{(documentation.title as string) ||
																		"Not specified"}
																</span>
																<span>
																	Content:{" "}
																	{(documentation.content as string) ||
																		"Not specified"}
																</span>
															</div>
														</div>
													)
												)}
											</div>
										</div>
									</div>
								)}

							{/* Examinations */}
							{caseDetails.examinations &&
								Array.isArray(caseDetails.examinations) &&
								caseDetails.examinations.length > 0 && (
									<div className="space-y-3">
										<div className="flex items-center gap-2">
											<Stethoscope className="h-5 w-5" />
											<h3 className="text-lg font-semibold">
												Examination findings
											</h3>
										</div>
										<div className="bg-slate-50 p-4 rounded-lg">
											<div className="space-y-3">
												{caseDetails.examinations.map(
													(examination, index: number) => (
														<div
															key={index}
															className="border-l-2 border-blue-200 pl-3"
														>
															<div className="font-medium">
																{examination.part || "Unknown examination part"}
															</div>
															<div className="text-sm text-muted-foreground grid grid-cols-1 gap-2">
																<span>
																	Result:{" "}
																	{examination.findings || "Not specified"}
																</span>
															</div>
														</div>
													)
												)}
											</div>
										</div>
									</div>
								)}

							{/* Blood Test Results */}
							{caseInvestigations &&
								Array.isArray(caseInvestigations) &&
								caseInvestigations.filter(
									(inv: CaseInvestigationModel) =>
										inv.investigation.type === InvestigationType.BLOOD_TEST
								).length > 0 && (
									<div className="space-y-3">
										<div className="flex items-center gap-2">
											<TestTube className="h-5 w-5" />
											<h3 className="text-lg font-semibold">
												Blood test results
											</h3>
										</div>
										<div className="bg-slate-50 p-4 rounded-lg">
											<div className="space-y-3">
												{caseInvestigations
													.filter(
														(inv: CaseInvestigationModel) =>
															inv.investigation.type ===
															InvestigationType.BLOOD_TEST
													)
													.map(
														(
															investigation: CaseInvestigationModel,
															index: number
														) => {
															return (
																<div
																	key={index}
																	className="border-l-2 border-blue-200 pl-3"
																>
																	<div className="font-medium">
																		{(investigation.investigation
																			.name as string) ||
																			"Unknown investigation"}
																	</div>
																	<div className="text-sm text-muted-foreground grid grid-cols-1 gap-2">
																		<span>Result:</span>
																		<div className="border rounded-md overflow-hidden">
																			<Table className="text-xs">
																				<TableHeader>
																					<TableRow>
																						<TableHead>Name</TableHead>
																						<TableHead>Value</TableHead>
																					</TableRow>
																				</TableHeader>
																				<TableBody>
																					{JSON.parse(investigation.result).map(
																						(item: BloodTestResult) => {
																							return (
																								<TableRow key={item.name}>
																									<TableCell>
																										{item.name}
																									</TableCell>
																									<TableCell>
																										{item.value} {item.unit}
																									</TableCell>
																								</TableRow>
																							);
																						}
																					)}
																				</TableBody>
																			</Table>
																		</div>
																	</div>
																</div>
															);
														}
													)}
											</div>
										</div>
									</div>
								)}

							{/* Specialized Investigations */}
							{caseInvestigations &&
								Array.isArray(caseInvestigations) &&
								caseInvestigations.filter(
									(inv: CaseInvestigationModel) =>
										inv.investigation.type === InvestigationType.IMAGING ||
										inv.investigation.type === InvestigationType.DEFAULT
								).length > 0 && (
									<div className="space-y-3">
										<div className="flex items-center gap-2">
											<Stethoscope className="h-5 w-5" />
											<h3 className="text-lg font-semibold">
												Specialized Investigations
											</h3>
										</div>
										<div className="bg-slate-50 p-4 rounded-lg">
											<div className="space-y-3">
												{caseInvestigations
													.filter(
														(inv: CaseInvestigationModel) =>
															inv.investigation.type ===
																InvestigationType.IMAGING ||
															inv.investigation.type ===
																InvestigationType.DEFAULT
													)
													.map(
														(
															investigation: CaseInvestigationModel,
															index: number
														) => {
															return (
																<div
																	key={index}
																	className="border-l-2 border-blue-200 pl-3"
																>
																	<div className="font-medium">
																		{(investigation.investigation
																			.name as string) ||
																			"Unknown investigation"}
																	</div>
																	<div className="text-sm text-muted-foreground grid grid-cols-1 gap-2">
																		<span>
																			Result:{" "}
																			{(investigation.result as string) ||
																				"Not specified"}
																		</span>
																	</div>
																</div>
															);
														}
													)}
											</div>
										</div>
									</div>
								)}

							{/* Recommended Max Attempts and Duration */}
							<div className="space-y-3">
								<div className="flex items-center gap-2">
									<Computer className="h-5 w-5" />
									<h3 className="text-lg font-semibold">
										Recommended max attempts and duration
									</h3>
								</div>
								<div className="bg-slate-50 p-4 rounded-lg">
									<div className="space-y-3">
										<div className="border-l-2 border-blue-200 pl-3">
											<span className="font-medium">
												Recommended max attempts:
											</span>
											<span> {caseDetails.recommended_max_attempt ?? 0}</span>
										</div>
										<div className="border-l-2 border-blue-200 pl-3">
											<span className="font-medium">
												Recommended max duration:
											</span>
											<span>
												{" "}
												{caseDetails.recommended_max_duration ?? 0} minutes
											</span>
										</div>
									</div>
								</div>
							</div>

							{/* Bleep Message */}
							{caseDetails.bleep_message && (
								<div className="space-y-3">
									<div className="flex items-center gap-2">
										<Bell className="h-5 w-5" />
										<h3 className="text-lg font-semibold">Case prompt</h3>
									</div>
									<div className="bg-slate-50 p-4 rounded-lg">
										<p className="text-sm">{caseDetails.bleep_message}</p>
									</div>
								</div>
							)}

							{/* Feedback Prompt */}
							{caseDetails.feedback_prompt && (
								<div className="space-y-3">
									<h3 className="text-lg font-semibold">Feedback prompt</h3>
									<div className="bg-slate-50 p-4 rounded-lg">
										<p className="text-sm">{caseDetails.feedback_prompt}</p>
									</div>
								</div>
							)}
						</div>
					)}
				</ScrollArea>
			</DialogContent>
		</Dialog>
	);
}
