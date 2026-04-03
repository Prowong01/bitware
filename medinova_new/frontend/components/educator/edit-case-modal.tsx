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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
	PlusCircle,
	Trash2,
	Save,
	AlertCircle,
	CheckCircle,
	Loader2,
	FilePenLine,
} from "lucide-react";
import {
	Documentation,
	Medication,
	SpecializedInvestigation,
	UpdateCaseModel,
} from "@/lib/models/case-model";
import {
	CaseCategory,
	CaseDifficulty,
	CaseVisibility,
	Gender,
	InvestigationType,
} from "@/lib/models/enum";
import { CaseOperation } from "@/lib/operations/case-operation";
import { CaseInvestigationOperation } from "@/lib/operations/case-investigation-operation";
import { InvestigationOperation } from "@/lib/operations/investigation-operation";
import { BloodTestResult } from "@/lib/models/investigation-model";
import { useUser } from "@/contexts/user-context";
import { Checkbox } from "../ui/checkbox";

interface EditCaseModalProps {
	caseId: string | null;
	isOpen: boolean;
	onClose: () => void;
	onSaveSuccess: () => void;
}

export function EditCaseModal({
	caseId,
	isOpen,
	onClose,
	onSaveSuccess,
}: EditCaseModalProps) {
	const [formData, setFormData] = useState<UpdateCaseModel>({
		case_name: "",
		case_difficulty: CaseDifficulty.INTERMEDIATE,
		visibility: CaseVisibility.INSTITUTION,
		creator_id: "",
		institution_id: "",
		case_category: "",
		patient_data: {
			name: "",
			age: 30,
			gender: Gender.MALE,
			height: "",
			weight: "",
			chief_complaint: "",
			background: "",
			instructions: "",
			diagnosis: "",
			date_of_birth: "",
			allergies: "",
			resuscitation_status: "",
			hospital_number: "",
			vital_signs: {
				temperature: "",
				blood_pressure: "",
				heart_rate: "",
				respiratory_rate: "",
				oxygen_saturation: "",
			},
		},
		current_medications: [],
		documentations: [],
		examinations: [],
		assignments: 0,
		recommended_max_attempt: null,
		recommended_max_duration: null,
		feedback_prompt: "",
		bleep_message: "",
		updated_at: new Date().toISOString(),
	});

	const [examinationOptions] = useState<string[]>([
		"Neurological",
		"Ophthalmology",
		"Ear, nose and throat",
		"Neck",
		"Upper limb",
		"Lower limb",
		"Chest",
		"Abdomen",
		"Per rectum",
		"Genital",
	]);

	const [caseInvestigations, setCaseInvestigations] = useState<
		SpecializedInvestigation[]
	>([]);

	const [availableInvestigations, setAvailableInvestigations] = useState<
		SpecializedInvestigation[]
	>([]);

	const [loading, setLoading] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [saveStatus, setSaveStatus] = useState<{
		type: "success" | "error" | null;
		message: string;
	}>({ type: null, message: "" });

	const caseOperation = new CaseOperation();
	const caseInvestigationOperation = new CaseInvestigationOperation();
	const investigationOperation = new InvestigationOperation();
	const { profile } = useUser();

	useEffect(() => {
		if (isOpen && caseId) {
			fetchCaseData();
			fetchAvailableInvestigations();
		}
	}, [isOpen, caseId]); // eslint-disable-line react-hooks/exhaustive-deps

	const fetchCaseData = async () => {
		if (!caseId) return;

		try {
			setLoading(true);
			setError(null);

			const data = await caseOperation.getCaseById(caseId);
			const investigations =
				await caseInvestigationOperation.getCaseInvestigationsByCaseId(caseId);

			// Transform database data to form format
			setFormData({
				case_name: data.case_name || "",
				case_category: data.case_category || "",
				case_difficulty: data.case_difficulty || CaseDifficulty.INTERMEDIATE,
				visibility: data.visibility || CaseVisibility.INSTITUTION,
				patient_data: {
					name: data.patient_data?.name || "",
					age: data.patient_data?.age || 30,
					gender: data.patient_data?.gender || Gender.OTHER,
					height: data.patient_data?.height || "",
					weight: data.patient_data?.weight || "",
					chief_complaint: data.patient_data?.chief_complaint || "",
					background: data.patient_data?.background || "",
					instructions: data.patient_data?.instructions || "",
					diagnosis: data.patient_data?.diagnosis || "",
					date_of_birth: data.patient_data?.date_of_birth || "",
					allergies: data.patient_data?.allergies || "",
					resuscitation_status: data.patient_data?.resuscitation_status || "",
					hospital_number: data.patient_data?.hospital_number || "",
					vital_signs: {
						temperature:
							data.patient_data?.vital_signs?.temperature?.toString() || "",
						blood_pressure:
							data.patient_data?.vital_signs?.blood_pressure || "",
						heart_rate:
							data.patient_data?.vital_signs?.heart_rate?.toString() || "",
						respiratory_rate:
							data.patient_data?.vital_signs?.respiratory_rate?.toString() ||
							"",
						oxygen_saturation:
							data.patient_data?.vital_signs?.oxygen_saturation?.toString() ||
							"",
					},
				},
				current_medications: data.current_medications || [],
				documentations: data.documentations || [],
				examinations: data.examinations || [],
				feedback_prompt: data.feedback_prompt || "",
				bleep_message: data.bleep_message || "",
				assignments: data.assignments || 0,
				recommended_max_attempt: data.recommended_max_attempt || null,
				recommended_max_duration: data.recommended_max_duration || null,
				creator_id: data.creator?.id,
				institution_id: data.institution?.id || null,
				updated_at: data.updated_at || new Date().toISOString(),
			});

			setCaseInvestigations(
				investigations.map((inv) => {
					return {
						investigation_id: inv.investigation.id,
						investigation_name: inv.investigation.name,
						result: inv.result,
						type: inv.investigation.type,
					};
				})
			);
		} catch (err: unknown) {
			const error = err as Error;
			console.error("Error fetching case data:", error);
			setError(error.message || "Failed to load case data");
		} finally {
			setLoading(false);
		}
	};

	const fetchAvailableInvestigations = async () => {
		try {
			const investigations =
				await investigationOperation.getAllInvestigations();
			setAvailableInvestigations(
				investigations.map((inv) => ({
					investigation_id: inv.id,
					investigation_name: inv.name,
					result: inv.default_result,
					type: inv.type,
				}))
			);
		} catch (err: any) {
			console.error("Error fetching available investigations:", err);
			// Not critical, so we won't set a global error
		}
	};

	const handleInputChange = (field: string, value: string) => {
		if (field.startsWith("patient_data.vital_signs.")) {
			const vitalKey = field.split(
				"."
			)[2] as keyof UpdateCaseModel["patient_data"]["vital_signs"];
			setFormData((prev) => ({
				...prev,
				patient_data: {
					...prev.patient_data,
					vitalSigns: {
						...prev.patient_data.vital_signs,
						[vitalKey]: value,
					},
				},
			}));
		} else if (field.startsWith("patient_data.")) {
			const patientKey = field.split(".")[1] as keyof Omit<
				UpdateCaseModel["patient_data"],
				"vital_signs"
			>;
			setFormData((prev) => ({
				...prev,
				patient_data: {
					...prev.patient_data,
					[patientKey]: value,
				},
			}));
		} else {
			setFormData((prev) => ({
				...prev,
				[field]: value,
			}));
		}
	};

	const handleMedicationChange = (
		index: number,
		field: keyof Omit<Medication, "id">,
		value: string | boolean
	) => {
		const newMedications = formData.current_medications.map((med, i) =>
			i === index ? { ...med, [field]: value } : med
		);
		setFormData((prev) => ({ ...prev, current_medications: newMedications }));
	};

	const handleAddMedication = () => {
		setFormData((prev) => ({
			...prev,
			current_medications: [
				...prev.current_medications,
				{
					id: crypto.randomUUID(),
					name: "",
					dosage: "",
					frequency: "",
					duration: "",
					route: "",
					instructions: "",
					prn: false,
				},
			],
		}));
	};

	const handleRemoveMedication = (idToRemove: string) => {
		setFormData((prev) => ({
			...prev,
			current_medications: prev.current_medications.filter(
				(med) => med.id !== idToRemove
			),
		}));
	};

	const handleDocumentationChange = (
		index: number,
		field: keyof Omit<Documentation, "id">,
		value: string
	) => {
		const newDocumentations = formData.documentations.map((doc, i) =>
			i === index ? { ...doc, [field]: value } : doc
		);

		if (field === "type") {
			newDocumentations[index].title = value; // Sync title with type
		}

		setFormData((prev) => ({ ...prev, documentations: newDocumentations }));
	};

	const handleAddDocumentation = () => {
		setFormData((prev) => ({
			...prev,
			documentations: [
				...prev.documentations,
				{
					id: crypto.randomUUID(),
					type: "",
					title: "",
					content: "",
					created_at: new Date().toISOString(),
					author: profile?.user_details?.full_name || "Unknown",
					is_draft: false,
				},
			],
		}));
	};

	const handleRemoveDocumentation = (idToRemove: string) => {
		setFormData((prev) => ({
			...prev,
			documentations: prev.documentations.filter(
				(doc) => doc.id !== idToRemove
			),
		}));
	};

	const checkFormDataValidity = (): {
		validationResult: boolean;
		validationMessage: string | null;
	} => {
		// Basic validation
		if (!formData.case_name.trim()) {
			return {
				validationResult: false,
				validationMessage: "Case name is required.",
			};
		}
		if (!formData.case_difficulty) {
			return {
				validationResult: false,
				validationMessage: "Case difficulty is required.",
			};
		}
		if (!formData.patient_data.name.trim()) {
			return {
				validationResult: false,
				validationMessage: "Patient name is required.",
			};
		}

		if (
			formData.examinations.some(
				(exam) => !exam.part.trim() || exam.part === ""
			)
		) {
			return {
				validationResult: false,
				validationMessage: "All examination parts are required.",
			};
		}

		if (
			formData.examinations.some(
				(exam) => !exam.findings.trim() || exam.findings === ""
			)
		) {
			return {
				validationResult: false,
				validationMessage: "All examination findings are required.",
			};
		}

		if (
			caseInvestigations.some(
				(inv) => !inv.investigation_name.trim() || inv.investigation_name === ""
			)
		) {
			return {
				validationResult: false,
				validationMessage: "All investigation names are required.",
			};
		}

		let bloodTestValidation = true;

		caseInvestigations.forEach((inv) => {
			if (!inv.result.trim() || inv.result === "") {
				return {
					validationResult: false,
					validationMessage: "All investigation results are required.",
				};
			}

			if (inv.type === InvestigationType.BLOOD_TEST) {
				const results: BloodTestResult[] = JSON.parse(inv.result);
				if (results.some((item) => !item.value || item.value === "")) {
					bloodTestValidation = false;
				}
			}
		});

		if (!bloodTestValidation) {
			return {
				validationResult: false,
				validationMessage: "All blood test results are required.",
			};
		}

		return { validationResult: true, validationMessage: "" };
	};

	const handleSaveCase = async () => {
		// Basic validation
		const { validationResult, validationMessage } = checkFormDataValidity();
		if (!validationResult) {
			setSaveStatus({ type: "error", message: validationMessage || "" });
			return;
		}

		setSaving(true);
		setSaveStatus({ type: null, message: "" });

		try {
			await caseOperation.updateCase(
				caseId as string,
				formData,
				caseInvestigations
			);

			setSaveStatus({ type: "success", message: "Case updated successfully!" });
			setTimeout(() => {
				onSaveSuccess();
				onClose();
			}, 1500);
		} catch (err: unknown) {
			const error = err as Error;
			console.error("Error updating case:", error);
			setSaveStatus({
				type: "error",
				message: error.message || "Failed to update case",
			});
		} finally {
			setSaving(false);
		}
	};

	const handleAddExamination = () => {
		setFormData((prev) => ({
			...prev,
			examinations: [
				...prev.examinations,
				{
					part: "",
					findings: "",
				},
			],
		}));
	};

	const handleExaminationChange = (index: number, value: string) => {
		const newExaminations = formData.examinations.map((exam, i) => {
			if (i !== index) return exam;

			return { ...exam, part: value };
		});

		setFormData((prev) => ({
			...prev,
			examinations: newExaminations,
		}));
	};

	const handleExaminationFindingsChange = (index: number, value: string) => {
		const newExaminations = formData.examinations.map((exam, i) => {
			if (i !== index) return exam;

			return { ...exam, findings: value };
		});

		setFormData((prev) => ({
			...prev,
			examinations: newExaminations,
		}));
	};

	const handleRemoveExamination = (indexToRemove: number) => {
		setFormData((prev) => ({
			...prev,
			examinations: prev.examinations.filter(
				(_exam, index) => index !== indexToRemove
			),
		}));
	};

	const handleInvestigationChange = (index: number, name: string) => {
		setCaseInvestigations((prev) =>
			prev.map((investigation, i) =>
				i === index
					? {
							...investigation,
							investigation_name: name,
							investigation_id:
								availableInvestigations.find(
									(inv) => inv.investigation_name === name
								)?.investigation_id || "",
							type:
								availableInvestigations.find(
									(inv) => inv.investigation_name === name
								)?.type || null,
							result:
								availableInvestigations.find(
									(inv) => inv.investigation_name === name
								)?.result || "",
					  }
					: investigation
			)
		);
	};

	const handleAddInvestigation = () => {
		setCaseInvestigations((prev) => [
			...prev,
			{ investigation_id: "", investigation_name: "", result: "", type: null },
		]);
	};

	const handleRemoveInvestigation = (investigationId: string) => {
		setCaseInvestigations((prev) =>
			prev.filter(
				(investigation) => investigation.investigation_id !== investigationId
			)
		);
	};

	const handleInvestigationResultChange = (
		index: number,
		value: string,
		type?: InvestigationType,
		bloodTestResultName?: string
	) => {
		if (type === InvestigationType.BLOOD_TEST && bloodTestResultName) {
			// For blood tests, we expect the result to be a JSON string of BloodTestResult[]
			const currentResults: BloodTestResult[] = JSON.parse(
				caseInvestigations[index].result
			);
			const updatedResults = currentResults.map((item) =>
				item.name === bloodTestResultName ? { ...item, value: value } : item
			);

			setCaseInvestigations((prev) =>
				prev.map((investigation, i) =>
					i === index
						? { ...investigation, result: JSON.stringify(updatedResults) }
						: investigation
				)
			);
		} else {
			setCaseInvestigations((prev) =>
				prev.map((investigation, i) =>
					i === index ? { ...investigation, result: value } : investigation
				)
			);
		}
	};

	const getInvestigationForm = (
		inv: SpecializedInvestigation,
		index: number,
		cardType: "blood_test" | "specialized" = "specialized"
	) => {
		// Determine which dropdown filter to use based on card type when inv.type is null
		const useBloodTestDropdown = cardType === "blood_test";

		if (inv.type === InvestigationType.BLOOD_TEST) {
			return (
				<div
					key={inv.investigation_id}
					className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_2fr_auto] items-start p-3 border rounded-lg"
				>
					<div className="space-y-2">
						<Label htmlFor={`inv-name-${index}`}>Name of Investigation</Label>
						<Select
							value={caseInvestigations[index].investigation_name}
							onValueChange={(value) => handleInvestigationChange(index, value)}
						>
							<SelectTrigger className="w-full" id={`inv-name-${index}`}>
								<SelectValue placeholder="Select blood test" />
							</SelectTrigger>
							<SelectContent className="max-h-[300px] overflow-y-auto">
								{availableInvestigations
									.filter(
										(invOption) =>
											// Only show Blood Test type investigations
											invOption.type === InvestigationType.BLOOD_TEST &&
											(!caseInvestigations.some(
												(selected) =>
													selected.investigation_id ===
													invOption.investigation_id
											) ||
												invOption.investigation_id === inv.investigation_id)
									)
									.map((invOption) => (
										<SelectItem
											key={invOption.investigation_id}
											value={invOption.investigation_name}
										>
											{invOption.investigation_name}
										</SelectItem>
									))}
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label>Result:</Label>
						{JSON.parse(inv.result).map((item: BloodTestResult) => (
							<div
								key={`${item.name}-${index}`}
								className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_2fr_1fr] items-center"
							>
								<Label htmlFor={`inv-result-${item.name}-${index}`}>
									{item.name}
								</Label>
								<Input
									id={`inv-result-${item.name}-${index}`}
									placeholder="Enter result"
									value={item.value}
									onChange={(e) =>
										handleInvestigationResultChange(
											index,
											e.target.value,
											InvestigationType.BLOOD_TEST,
											item.name
										)
									}
								/>
								<div className="flex justify-end">
									{item.reference_range_default} {item.unit}
								</div>
							</div>
						))}
					</div>
					<Button
						variant="outline"
						size="icon"
						onClick={() => handleRemoveInvestigation(inv.investigation_id)}
						disabled={caseInvestigations.length === 0}
					>
						<Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
						<span className="sr-only">Remove investigation</span>
					</Button>
				</div>
			);
		} else {
			return (
				<div
					key={inv.investigation_id}
					className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_2fr_auto] items-end p-3 border rounded-lg"
				>
					<div className="space-y-2">
						<Label htmlFor={`inv-name-${index}`}>Name of Investigation</Label>
						<Select
							value={caseInvestigations[index].investigation_name}
							onValueChange={(value) => handleInvestigationChange(index, value)}
						>
							<SelectTrigger className="w-full" id={`inv-name-${index}`}>
								<SelectValue placeholder="Select investigation" />
							</SelectTrigger>
							<SelectContent className="max-h-[300px] overflow-y-auto">
								{availableInvestigations
									.filter((invOption) => {
										// Filter based on which card we're in
										const typeMatches = useBloodTestDropdown
											? invOption.type === InvestigationType.BLOOD_TEST
											: invOption.type !== InvestigationType.BLOOD_TEST;

										return (
											typeMatches &&
											(!caseInvestigations.some(
												(selected) =>
													selected.investigation_id ===
													invOption.investigation_id
											) ||
												invOption.investigation_id === inv.investigation_id)
										);
									})
									.map((invOption) => (
										<SelectItem
											key={invOption.investigation_id}
											value={invOption.investigation_name}
										>
											{invOption.investigation_name}
										</SelectItem>
									))}
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-2">
						<Label htmlFor={`inv-result-${index}`}>Result</Label>
						<Input
							id={`inv-result-${index}`}
							placeholder="e.g., Normal, Elevated, Positive"
							value={inv.result}
							onChange={(e) =>
								handleInvestigationResultChange(index, e.target.value)
							}
						/>
					</div>
					<Button
						variant="outline"
						size="icon"
						onClick={() => handleRemoveInvestigation(inv.investigation_id)}
						disabled={caseInvestigations.length === 0}
					>
						<Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
						<span className="sr-only">Remove investigation</span>
					</Button>
				</div>
			);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-5xl max-h-[90vh]">
				<DialogHeader>
					<div className="flex items-center gap-2">
						<FilePenLine />
						<DialogTitle>Edit case</DialogTitle>
					</div>
				</DialogHeader>

				<ScrollArea className="max-h-[70vh]">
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

					{!loading && !error && (
						<div className="space-y-6">
							{/* Case Information */}
							<div className="space-y-4">
								<h3 className="text-lg font-semibold">Case information</h3>
								<div className="grid grid-cols-2 gap-4">
									<div className="space-y-2 col-span-2">
										<Label htmlFor="case-name">Case name *</Label>
										<Input
											id="case-name"
											value={formData.case_name}
											onChange={(e) =>
												handleInputChange("case_name", e.target.value)
											}
											placeholder="Enter case name"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="case-category">Category</Label>
										<Select
											value={formData.case_category}
											onValueChange={(value) =>
												handleInputChange("case_category", value)
											}
										>
											<SelectTrigger>
												<SelectValue placeholder="Select category" />
											</SelectTrigger>
											<SelectContent className="max-h-[300px] overflow-y-auto">
												<SelectItem value={CaseCategory.ACUTE_AND_EMERGENCY}>
													Acute and emergency
												</SelectItem>
												<SelectItem value={CaseCategory.CANCER}>
													Cancer
												</SelectItem>
												<SelectItem value={CaseCategory.CARDIOVASCULAR}>
													Cardiovascular
												</SelectItem>
												<SelectItem value={CaseCategory.CHILD_HEALTH}>
													Child health
												</SelectItem>
												<SelectItem value={CaseCategory.CLINICAL_HAEMATOLOGY}>
													Clinical haematology
												</SelectItem>
												<SelectItem value={CaseCategory.CLINICAL_IMAGING}>
													Clinical imaging
												</SelectItem>
												<SelectItem value={CaseCategory.DERMATOLOGY}>
													Dermatology
												</SelectItem>
												<SelectItem value={CaseCategory.EAR_NOSE_AND_THROAT}>
													Ear, nose and throat
												</SelectItem>
												<SelectItem
													value={CaseCategory.ENDOCRINE_AND_METABOLIC}
												>
													Endocrine and metabolic
												</SelectItem>
												<SelectItem
													value={CaseCategory.GASTROINTESTINAL_INCLUDING_LIVER}
												>
													Gastrointestinal including liver
												</SelectItem>
												<SelectItem
													value={
														CaseCategory.GENERAL_PRACTICE_AND_PRIMARY_HEALTHCARE
													}
												>
													General practice and primary healthcare
												</SelectItem>
												<SelectItem value={CaseCategory.INFECTION}>
													Infection
												</SelectItem>
												<SelectItem
													value={CaseCategory.MEDICINE_OF_OLDER_ADULT}
												>
													Medicine of older adult
												</SelectItem>
												<SelectItem value={CaseCategory.MENTAL_HEALTH}>
													Mental health
												</SelectItem>
												<SelectItem value={CaseCategory.MUSCULOSKELETAL}>
													Musculoskeletal
												</SelectItem>
												<SelectItem value={CaseCategory.NEUROSCIENCES}>
													Neurosciences
												</SelectItem>
												<SelectItem
													value={CaseCategory.OBSTETRICS_AND_GYNAECOLOGY}
												>
													Obstetrics and gynaecology
												</SelectItem>
												<SelectItem value={CaseCategory.OPHTHALMOLOGY}>
													Ophthalmology
												</SelectItem>
												<SelectItem
													value={CaseCategory.PALLIATIVE_AND_END_OF_LIFE_CARE}
												>
													Palliative and end of life care
												</SelectItem>
												<SelectItem
													value={
														CaseCategory.PERIOPERATIVE_MEDICINE_AND_ANAESTHESIA
													}
												>
													Perioperative medicine and anaesthesia
												</SelectItem>
												<SelectItem value={CaseCategory.RENAL_AND_UROLOGY}>
													Renal and urology
												</SelectItem>
												<SelectItem value={CaseCategory.RESPIRATORY}>
													Respiratory
												</SelectItem>
												<SelectItem value={CaseCategory.SEXUAL_HEALTH}>
													Sexual health
												</SelectItem>
												<SelectItem value={CaseCategory.THORACIC_SURGERY}>
													Thoracic surgery
												</SelectItem>
												<SelectItem value={CaseCategory.GENERAL_SURGERY}>
													General surgery
												</SelectItem>
												<SelectItem value={CaseCategory.PLASTIC_SURGERY}>
													Plastic surgery
												</SelectItem>
												<SelectItem value={CaseCategory.BREAST_SURGERY}>
													Breast surgery
												</SelectItem>
												<SelectItem
													value={CaseCategory.ORAL_AND_MAXILLOFACIAL_SURGERY}
												>
													Oral and maxillofacial surgery
												</SelectItem>
												<SelectItem
													value={CaseCategory.TRANSPLANTATION_SURGERY}
												>
													Transplantation surgery
												</SelectItem>
											</SelectContent>
										</Select>
									</div>
									<div className="space-y-2">
										<Label htmlFor="difficulty">Difficulty *</Label>
										<Select
											value={formData.case_difficulty}
											onValueChange={(value) =>
												handleInputChange("case_difficulty", value)
											}
										>
											<SelectTrigger>
												<SelectValue placeholder="Select difficulty" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value={CaseDifficulty.BEGINNER}>
													Beginner
												</SelectItem>
												<SelectItem value={CaseDifficulty.INTERMEDIATE}>
													Intermediate
												</SelectItem>
												<SelectItem value={CaseDifficulty.ADVANCED}>
													Advanced
												</SelectItem>
											</SelectContent>
										</Select>
									</div>
									<div className="space-y-2">
										<Label htmlFor="visibility">Visibility</Label>
										<Select
											value={formData.visibility}
											onValueChange={(value) =>
												handleInputChange("visibility", value)
											}
										>
											<SelectTrigger>
												<SelectValue placeholder="Select visibility" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value={CaseVisibility.PRIVATE}>
													Private
												</SelectItem>
												<SelectItem value={CaseVisibility.INSTITUTION}>
													Institution
												</SelectItem>
												<SelectItem value={CaseVisibility.PUBLIC}>
													Public
												</SelectItem>
											</SelectContent>
										</Select>
										<p className="text-xs text-muted-foreground">
											{formData.visibility === CaseVisibility.PRIVATE &&
												"Only you can see and use this case"}
											{formData.visibility === CaseVisibility.INSTITUTION &&
												"All educators in your institution can see and use this case"}
											{formData.visibility === CaseVisibility.PUBLIC &&
												"All educators across all institutions can see and use this case"}
											{!formData.visibility &&
												"Choose who can access this case"}
										</p>
									</div>
								</div>
							</div>

							<Separator />

							{/* Patient Information */}
							<div className="space-y-4">
								<h3 className="text-lg font-semibold">Patient information</h3>
								<div className="grid grid-cols-2 gap-4">
									<div className="space-y-2">
										<Label htmlFor="patient-name">Patient name *</Label>
										<Input
											id="patient-name"
											value={formData.patient_data.name}
											onChange={(e) =>
												handleInputChange("patient_data.name", e.target.value)
											}
											placeholder="Enter patient name"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="patient-age">Age</Label>
										<Input
											id="patient-age"
											value={formData.patient_data.age}
											onChange={(e) =>
												handleInputChange("patient_data.age", e.target.value)
											}
											placeholder="Enter age"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="patient-date-of-birth">Date of birth</Label>
										<Input
											id="patient-date-of-birth"
											value={formData.patient_data.date_of_birth}
											onChange={(e) =>
												handleInputChange(
													"patient_data.date_of_birth",
													e.target.value
												)
											}
											placeholder="Enter date of birth"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="patient-gender">Gender</Label>
										<Select
											value={formData.patient_data.gender}
											onValueChange={(value) =>
												handleInputChange("patient_data.gender", value)
											}
										>
											<SelectTrigger>
												<SelectValue placeholder="Select gender" />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value={Gender.MALE}>Male</SelectItem>
												<SelectItem value={Gender.FEMALE}>Female</SelectItem>
												<SelectItem value={Gender.OTHER}>Other</SelectItem>
											</SelectContent>
										</Select>
									</div>
									<div className="space-y-2">
										<Label htmlFor="patient-height">Height</Label>
										<Input
											id="patient-height"
											value={formData.patient_data.height}
											onChange={(e) =>
												handleInputChange("patient_data.height", e.target.value)
											}
											placeholder="e.g., 175 cm"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="patient-weight">Weight</Label>
										<Input
											id="patient-weight"
											value={formData.patient_data.weight}
											onChange={(e) =>
												handleInputChange("patient_data.weight", e.target.value)
											}
											placeholder="e.g., 70 kg"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="patient-allergies">Allergies</Label>
										<Input
											id="patient-allergies"
											value={formData.patient_data.allergies}
											onChange={(e) =>
												handleInputChange(
													"patient_data.allergies",
													e.target.value
												)
											}
											placeholder="e.g., Penicillin"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="patient-resuscitation-status">
											Resuscitation status
										</Label>
										<Input
											id="patient-resuscitation-status"
											value={formData.patient_data.resuscitation_status}
											onChange={(e) =>
												handleInputChange(
													"patient_data.resuscitation_status",
													e.target.value
												)
											}
											placeholder="e.g., Do Not Resuscitate"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="patient-hospital-number">
											Hospital number
										</Label>
										<Input
											id="patient-hospital-number"
											value={formData.patient_data.hospital_number}
											onChange={(e) =>
												handleInputChange(
													"patient_data.hospital_number",
													e.target.value
												)
											}
											placeholder="e.g., 70 kg"
										/>
									</div>
								</div>
								<div className="space-y-2">
									<Label htmlFor="chief-complaint">Presenting complaint</Label>
									<Textarea
										id="chief-complaint"
										value={formData.patient_data.chief_complaint}
										onChange={(e) =>
											handleInputChange(
												"patient_data.chief_complaint",
												e.target.value
											)
										}
										placeholder="Describe the patient's primary concern"
										rows={3}
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="background">Patient&apos;s background</Label>
									<Textarea
										id="background"
										value={formData.patient_data.background}
										onChange={(e) =>
											handleInputChange(
												"patient_data.background",
												e.target.value
											)
										}
										placeholder="Describe the patient's background history"
										rows={3}
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="instructions">Patient instructions</Label>
									<Textarea
										id="instructions"
										value={formData.patient_data.instructions}
										onChange={(e) =>
											handleInputChange(
												"patient_data.instructions",
												e.target.value
											)
										}
										placeholder="Describe instructions for the patient"
										rows={3}
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="diagnosis">Patient&apos;s diagnosis</Label>
									<Input
										id="diagnosis"
										value={formData.patient_data.diagnosis}
										onChange={(e) =>
											handleInputChange(
												"patient_data.diagnosis",
												e.target.value
											)
										}
										placeholder="State the patient's diagnosis"
									/>
								</div>
							</div>

							{/* Vital Signs */}
							<div className="space-y-4">
								<h4 className="font-medium">Vital signs</h4>
								<div className="grid grid-cols-2 gap-4">
									<div className="space-y-2">
										<Label htmlFor="temperature">Temperature</Label>
										<Input
											id="temperature"
											name="temperature"
											value={formData.patient_data.vital_signs.temperature}
											onChange={(e) =>
												handleInputChange(
													"patient_data.vital_signs.temperature",
													e.target.value
												)
											}
											placeholder="e.g., 37.1°C"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="blood_pressure">Blood pressure</Label>
										<Input
											id="blood_pressure"
											name="blood_pressure"
											value={formData.patient_data.vital_signs.blood_pressure}
											onChange={(e) =>
												handleInputChange(
													"patient_data.vital_signs.blood_pressure",
													e.target.value
												)
											}
											placeholder="e.g., 120/80 mmHg"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="heart_rate">Heart rate</Label>
										<Input
											id="heart_rate"
											name="heart_rate"
											value={formData.patient_data.vital_signs.heart_rate}
											onChange={(e) =>
												handleInputChange(
													"patient_data.vital_signs.heart_rate",
													e.target.value
												)
											}
											placeholder="e.g., 80 bpm"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="respiratory_rate">Respiratory rate</Label>
										<Input
											id="respiratory_rate"
											name="respiratory_rate"
											value={formData.patient_data.vital_signs.respiratory_rate}
											onChange={(e) =>
												handleInputChange(
													"patient_data.vital_signs.respiratory_rate",
													e.target.value
												)
											}
											placeholder="e.g., 18 breaths/min"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="oxygen_saturation">Oxygen saturation</Label>
										<Input
											id="oxygen_saturation"
											name="oxygen_saturation"
											value={
												formData.patient_data.vital_signs.oxygen_saturation
											}
											onChange={(e) =>
												handleInputChange(
													"patient_data.vital_signs.oxygen_saturation",
													e.target.value
												)
											}
											placeholder="e.g., 98%"
										/>
									</div>
								</div>
							</div>

							<Separator />

							{/* Current Medications */}
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<h3 className="text-lg font-semibold">Current medications</h3>
									<Button
										type="button"
										onClick={handleAddMedication}
										size="sm"
										variant="outline"
									>
										<PlusCircle className="h-4 w-4 mr-2" />
										Add new medication
									</Button>
								</div>
								<div className="space-y-3">
									{formData.current_medications.map((medication, index) => (
										<div
											key={medication.id}
											className="relative space-y-4 p-4 border rounded-lg"
										>
											<Button
												type="button"
												onClick={() => handleRemoveMedication(medication.id)}
												size="icon"
												variant="outline"
												className="absolute top-2 right-2 text-red-500 hover:text-red-700"
												disabled={formData.current_medications.length === 0}
											>
												<Trash2 className="h-4 w-4" />
											</Button>
											<div className="space-y-4 pr-12">
												{/* Row 1: Medication name - full width */}
												<div className="space-y-2">
													<Label htmlFor={`med-name-${index}`}>
														Medication name
													</Label>
													<Input
														id={`med-name-${index}`}
														value={medication.name}
														onChange={(e) =>
															handleMedicationChange(
																index,
																"name",
																e.target.value
															)
														}
														placeholder="e.g., Metronidazole"
													/>
												</div>

												{/* Row 2: Dosage and Route - side by side */}
												<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
													<div className="space-y-2">
														<Label htmlFor={`med-amount-${index}`}>
															Dosage
														</Label>
														<Input
															id={`med-amount-${index}`}
															value={medication.dosage}
															onChange={(e) =>
																handleMedicationChange(
																	index,
																	"dosage",
																	e.target.value
																)
															}
															placeholder="e.g., 500mg"
														/>
													</div>
													<div className="space-y-2">
														<Label htmlFor={`med-route-${index}`}>Route</Label>
														<Input
															id={`med-route-${index}`}
															placeholder="e.g., PO, IV"
															value={medication.route}
															onChange={(e) =>
																handleMedicationChange(
																	index,
																	"route",
																	e.target.value
																)
															}
														/>
													</div>
												</div>

												{/* Row 3: Frequency and Duration - side by side */}
												<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
													<div className="space-y-2">
														<Label htmlFor={`med-doses-${index}`}>
															Frequency
														</Label>
														<Input
															id={`med-doses-${index}`}
															value={medication.frequency}
															onChange={(e) =>
																handleMedicationChange(
																	index,
																	"frequency",
																	e.target.value
																)
															}
															placeholder="e.g., Every 8 hours"
														/>
													</div>
													<div className="space-y-2">
														<Label htmlFor={`med-duration-${index}`}>
															Duration
														</Label>
														<Input
															id={`med-duration-${index}`}
															placeholder="e.g., for 7 days"
															value={medication.duration}
															onChange={(e) =>
																handleMedicationChange(
																	index,
																	"duration",
																	e.target.value
																)
															}
														/>
													</div>
												</div>

												{/* Row 4: Special instructions - full width */}
												<div className="space-y-2">
													<Label htmlFor={`med-instructions-${index}`}>
														Special instructions
													</Label>
													<Textarea
														id={`med-instructions-${index}`}
														placeholder="e.g., Avoid alcohol"
														value={medication.instructions}
														onChange={(e) =>
															handleMedicationChange(
																index,
																"instructions",
																e.target.value
															)
														}
														rows={3}
													/>
												</div>

												<div className="space-y-2">
													<div className="flex items-center space-x-2">
														<Checkbox
															id={`med-prn-${index}`}
															checked={medication.prn || false}
															onCheckedChange={(checked) =>
																handleMedicationChange(index, "prn", checked)
															}
														/>
														<Label
															htmlFor={`med-prn-${index}`}
															className="text-sm"
														>
															PRN
														</Label>
													</div>
												</div>
											</div>
										</div>
									))}
									{formData.current_medications.length === 0 && (
										<p className="text-muted-foreground text-sm">
											No medications added yet.
										</p>
									)}
								</div>
							</div>

							<Separator />

							{/* Current Documentations */}
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<h3 className="text-lg font-semibold">Documentations</h3>
									<Button
										type="button"
										onClick={handleAddDocumentation}
										size="sm"
										variant="outline"
									>
										<PlusCircle className="h-4 w-4 mr-2" />
										Add new documentation
									</Button>
								</div>
								<div className="space-y-3">
									{formData.documentations.map((documentation, index) => (
										<div
											key={documentation.id}
											className="flex items-end gap-3 p-3 border rounded-lg"
										>
											<div className="flex-1 space-y-2">
												<Label htmlFor={`doc-type-${index}`}>
													Document type
												</Label>
												<Select
													value={documentation.type}
													onValueChange={(value) => {
														handleDocumentationChange(index, "type", value);
													}}
												>
													<SelectTrigger id={`doc-type-${index}`}>
														<SelectValue placeholder="Select document type" />
													</SelectTrigger>
													<SelectContent>
														<SelectItem value="Adult Ward Round">
															Adult Ward Round
														</SelectItem>
														<SelectItem value="Referral Letter">
															Referral Letter
														</SelectItem>
														<SelectItem value="Specialist Review">
															Specialist Review
														</SelectItem>
														<SelectItem value="Additional Note">
															Additional Note
														</SelectItem>
														<SelectItem value="Electronic Discharge Note">
															Electronic Discharge Note
														</SelectItem>
													</SelectContent>
												</Select>
											</div>
											<div className="flex-1 space-y-2">
												<Label htmlFor={`doc-title-${index}`}>Title</Label>
												<Input
													id={`doc-title-${index}`}
													value={documentation.title}
													onChange={(e) =>
														handleDocumentationChange(
															index,
															"title",
															e.target.value
														)
													}
													placeholder="e.g., Document title"
												/>
											</div>
											<div className="flex-1 space-y-2">
												<Label htmlFor={`doc-content-${index}`}>Content</Label>
												<Textarea
													id={`doc-content-${index}`}
													value={documentation.content}
													onChange={(e) =>
														handleDocumentationChange(
															index,
															"content",
															e.target.value
														)
													}
													placeholder="e.g., Document content"
												/>
											</div>
											<Button
												type="button"
												onClick={() =>
													handleRemoveDocumentation(documentation.id)
												}
												size="icon"
												variant="outline"
												className="text-red-500 hover:text-red-700"
												disabled={formData.documentations.length === 0}
											>
												<Trash2 className="h-4 w-4" />
											</Button>
										</div>
									))}
									{formData.documentations.length === 0 && (
										<p className="text-muted-foreground text-sm">
											No documentations added yet.
										</p>
									)}
								</div>
							</div>

							<Separator />

							{/* Current Examination Findings */}
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<h3 className="text-lg font-semibold">
										Examination findings
									</h3>
									<Button
										type="button"
										onClick={handleAddExamination}
										size="sm"
										variant="outline"
									>
										<PlusCircle className="h-4 w-4 mr-2" />
										Add examination finding
									</Button>
								</div>
								<div className="space-y-3">
									{formData.examinations?.map((examination, index) => (
										<div
											key={examination.part + index}
											className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_2fr_auto] p-3 border rounded-lg"
										>
											<div className="space-y-2">
												<Label htmlFor={`exam-name-${index}`}>
													Name of examination
												</Label>
												<Select
													value={formData.examinations[index].part}
													onValueChange={(value) =>
														handleExaminationChange(index, value)
													}
												>
													<SelectTrigger
														className="w-full"
														id={`exam-name-${index}`}
													>
														<SelectValue placeholder="Select examination" />
													</SelectTrigger>
													<SelectContent className="max-h-[300px] overflow-y-auto">
														{examinationOptions
															.filter(
																(examOption) =>
																	!formData.examinations.some(
																		(selected) => selected.part === examOption
																	) || examOption === examination.part
															)
															.map((examOption) => (
																<SelectItem key={examOption} value={examOption}>
																	{examOption}
																</SelectItem>
															))}
													</SelectContent>
												</Select>
											</div>
											<div className="space-y-2">
												<Label htmlFor={`exam-findings-${index}`}>
													Findings
												</Label>
												<Input
													id={`exam-findings-${index}`}
													placeholder="e.g. Normal, Abnormal"
													value={examination.findings}
													onChange={(e) =>
														handleExaminationFindingsChange(
															index,
															e.target.value
														)
													}
												/>
											</div>
											<Button
												variant="outline"
												size="icon"
												onClick={() => handleRemoveExamination(index)}
												disabled={formData.examinations.length === 0}
											>
												<Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
												<span className="sr-only">Remove examination</span>
											</Button>
										</div>
									))}
								</div>
							</div>

							<Separator />

							{/* Blood Test Results */}
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<h3 className="text-lg font-semibold">Blood test results</h3>
									<Button
										type="button"
										onClick={() => {
											setCaseInvestigations((prev) => [
												...prev,
												{
													investigation_id: "blood_" + crypto.randomUUID(),
													investigation_name: "",
													type: null,
													result: "",
												},
											]);
										}}
										size="sm"
										variant="outline"
									>
										<PlusCircle className="h-4 w-4 mr-2" />
										Add investigation
									</Button>
								</div>
								<div className="space-y-3">
									{caseInvestigations
										.filter(
											(inv) =>
												inv.type === InvestigationType.BLOOD_TEST ||
												(inv.type === null &&
													inv.investigation_name === "" &&
													inv.investigation_id.startsWith("blood_"))
										)
										.map((investigation) => {
											// Get the original index from the full array
											const originalIndex = caseInvestigations.findIndex(
												(item) =>
													item.investigation_id ===
													investigation.investigation_id
											);
											return getInvestigationForm(
												investigation,
												originalIndex,
												"blood_test"
											);
										})}
									{caseInvestigations.filter(
										(inv) =>
											inv.type === InvestigationType.BLOOD_TEST ||
											(inv.type === null &&
												inv.investigation_name === "" &&
												inv.investigation_id.startsWith("blood_"))
									).length === 0 && (
										<p className="text-muted-foreground text-sm">
											No blood tests added yet. Click &quot;Add
											Investigation&quot; above.
										</p>
									)}
								</div>
							</div>

							<Separator />

							{/* Specialized Investigations */}
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<h3 className="text-lg font-semibold">
										Specialized investigations
									</h3>
									<Button
										type="button"
										onClick={handleAddInvestigation}
										size="sm"
										variant="outline"
									>
										<PlusCircle className="h-4 w-4 mr-2" />
										Add investigation
									</Button>
								</div>
								<div className="space-y-3">
									{caseInvestigations
										.filter(
											(inv) =>
												inv.type === InvestigationType.IMAGING ||
												inv.type === InvestigationType.DEFAULT ||
												(inv.type === null &&
													inv.investigation_name === "" &&
													!inv.investigation_id.startsWith("blood_"))
										)
										.map((investigation) => {
											// Get the original index from the full array
											const originalIndex = caseInvestigations.findIndex(
												(item) =>
													item.investigation_id ===
													investigation.investigation_id
											);
											return getInvestigationForm(
												investigation,
												originalIndex,
												"specialized"
											);
										})}
									{caseInvestigations.filter(
										(inv) =>
											inv.type === InvestigationType.IMAGING ||
											inv.type === InvestigationType.DEFAULT ||
											(inv.type === null &&
												inv.investigation_name === "" &&
												!inv.investigation_id.startsWith("blood_"))
									).length === 0 && (
										<p className="text-muted-foreground text-sm">
											No specialized investigations added yet. Click &quot;Add
											Investigation&quot; above.
										</p>
									)}
								</div>
							</div>

							<Separator />

							{/* Recommended Max Attempt and Duration */}
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<h3 className="text-lg font-semibold">
										Recommended max attempts and case duration
									</h3>
								</div>
								<div className="grid grid-cols-1 gap-4 md:grid-cols-2 items-start p-3 border rounded-lg">
									<div className="space-y-2">
										<Label htmlFor="max-attempts">
											Recommended maximum attempts
										</Label>
										<Input
											id="max-attempts"
											type="number"
											min={1}
											value={formData.recommended_max_attempt || ""}
											onChange={(e) =>
												handleInputChange(
													"recommended_max_attempt",
													e.target.value ?? null
												)
											}
											placeholder="e.g., 3"
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="max-attempts">
											Recommended maximum case duration (in minutes)
										</Label>
										<Input
											id="max-attempts"
											type="number"
											min={1}
											value={formData.recommended_max_duration || ""}
											onChange={(e) =>
												handleInputChange(
													"recommended_max_duration",
													e.target.value ?? null
												)
											}
											placeholder="e.g., 60"
										/>
									</div>
								</div>
							</div>

							<Separator />

							{/* Bleep Message */}
							<div className="space-y-4">
								<h3 className="text-lg font-semibold">Case prompt</h3>
								<div className="space-y-2">
									<Label htmlFor="bleep-message">
										Prompt message for learner
									</Label>
									<Textarea
										id="bleep-message"
										value={formData.bleep_message}
										onChange={(e) =>
											handleInputChange("bleep_message", e.target.value)
										}
										placeholder="Example: 'Doctor, can you come to review the patient? They are deteriorating and need your assessment...'"
										rows={3}
									/>
									<p className="text-xs text-muted-foreground">
										This message will be shown to students when they start the
										case, simulating a ward nurse calling for assistance.
									</p>
								</div>
							</div>

							<Separator />

							{/* Feedback Prompt */}
							<div className="space-y-4">
								<h3 className="text-lg font-semibold">
									Feedback criteria prompt
								</h3>
								<div className="space-y-2">
									<Label htmlFor="feedback-prompt">
										Instructions for AI feedback
									</Label>
									<Textarea
										id="feedback-prompt"
										value={formData.feedback_prompt}
										onChange={(e) =>
											handleInputChange("feedback_prompt", e.target.value)
										}
										placeholder="Describe what criteria should be used to evaluate student performance on this case..."
										rows={4}
									/>
								</div>
							</div>

							{/* Save Status */}
							{saveStatus.type && (
								<div
									className={`flex items-center gap-2 p-3 rounded-lg ${
										saveStatus.type === "success"
											? "bg-green-50 border border-green-200 text-green-700"
											: "bg-red-50 border border-red-200 text-red-700"
									}`}
								>
									{saveStatus.type === "success" ? (
										<CheckCircle className="h-5 w-5" />
									) : (
										<AlertCircle className="h-5 w-5" />
									)}
									<span>{saveStatus.message}</span>
								</div>
							)}
						</div>
					)}
				</ScrollArea>

				<DialogFooter>
					<Button variant="outline" onClick={onClose} disabled={saving}>
						Cancel
					</Button>
					<Button
						onClick={handleSaveCase}
						disabled={
							saving || loading || !checkFormDataValidity().validationResult
						}
					>
						{saving ? (
							<>
								<Loader2 className="h-4 w-4 mr-2 animate-spin" />
								Saving...
							</>
						) : (
							<>
								<Save className="h-4 w-4 mr-2" />
								Save Changes
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
