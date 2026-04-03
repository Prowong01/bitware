"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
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
import {
    PlusCircle,
    Trash2,
    Wand2,
    ArrowLeft,
    Save,
    AlertCircle,
    CheckCircle,
    X,
    HelpCircle,
    CircleAlert,
    NotebookPen,
    CircleUserRound,
    PillBottle,
    Files,
    Activity,
    Stethoscope,
    TestTube,
    Microscope,
    Clock,
    Bell,
    ChartLine,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
    CaseCategory,
    CaseDifficulty,
    CaseVisibility,
    Gender,
    InvestigationType,
} from "@/lib/models/enum";
import {
    CaseGenerationRequest,
    CaseGenerationResponse,
    CreateCaseModel,
    Documentation,
    Examination,
    Medication,
    Patient,
    PatientVitalSigns,
    SpecializedInvestigation,
} from "@/lib/models/case-model";
import { LLMService } from "@/lib/services/llm-service";
import { useUser } from "@/contexts/user-context";
import { CaseOperation } from "@/lib/operations/case-operation";
import EducatorProtectedRoute from "@/components/auth/educator-protected-route";
import { InvestigationOperation } from "@/lib/operations/investigation-operation";
import { BloodTestResult } from "@/lib/models/investigation-model";
import {
    Tooltip,
    TooltipTrigger,
    TooltipContent,
} from "@/components/ui/tooltip";
import { useRouter } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";

const initialCaseData: CreateCaseModel = {
    case_name: "",
    case_category: "",
    case_difficulty: CaseDifficulty.BEGINNER,
    visibility: CaseVisibility.INSTITUTION,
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
    current_medications: [
        {
            id: crypto.randomUUID(),
            name: "",
            frequency: "",
            dosage: "",
            route: "",
            instructions: "",
            duration: "",
            prn: false,
        },
    ],
    documentations: [
        {
            id: crypto.randomUUID(),
            type: "",
            title: "",
            content: "",
            created_at: "",
            author: "",
            is_draft: false,
        },
    ],
    specialized_investigations: [],
    examinations: [],
    feedback_prompt: "",
    bleep_message: "",
    creator_id: "",
    institution_id: null,
    assignments: null,
    recommended_max_attempt: 10,
    recommended_max_duration: 15,
};

export default function CreateCaseForm() {
    const [viewMode, setViewMode] = useState<"prompt" | "form">("prompt");
    const [aiPrompt, setAiPrompt] = useState("");
    const [aiDifficulty, setAiDifficulty] = useState<string>("auto"); // "auto" means "Let AI Decide"
    const [aiCategory, setAiCategory] = useState<string>("auto"); // "auto" means "Let AI Decide"
    const [formData, setFormData] = useState<CreateCaseModel>(initialCaseData);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationStatus, setGenerationStatus] = useState<string>(""); // For progress updates
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<{
        type: "success" | "error" | null;
        message: string;
    }>({ type: null, message: "" });
    const [availableInvestigations, setAvailableInvestigations] = useState<
        SpecializedInvestigation[]
    >([]);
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
    const [progressWidth, setProgressWidth] = useState("0%");
    const router = useRouter();

    const { profile } = useUser();

    const llmService = new LLMService();
    const caseOperation = new CaseOperation();
    const investigationOperation = new InvestigationOperation();

    useEffect(() => {
        fetchAvailableInvestigations();
    }, []);

    useEffect(() => {
        if (isGenerating) {
            // Ensure start at 0 then trigger transition to 75% on next frame
            setProgressWidth("0%");
            const raf = requestAnimationFrame(() => setProgressWidth("95%"));
            return () => cancelAnimationFrame(raf);
        } else {
            setProgressWidth("0%");
        }
    }, [isGenerating]);

    const fetchAvailableInvestigations = async () => {
        try {
            const investigations =
                await investigationOperation.getAllInvestigations();
            setAvailableInvestigations(
                investigations.map((inv) => ({
                    investigation_id: inv.id,
                    investigation_name: inv.name,
                    type: inv.type,
                    result: inv.default_result,
                }))
            );
        } catch (error) {
            console.error("Error fetching investigations:", error);
        }
    };

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        if (name.startsWith("patient_data.")) {
            const patientKey = name.split(".")[1] as keyof Patient;
            setFormData((prev) => ({
                ...prev,
                patient_data: { ...prev.patient_data, [patientKey]: value },
            }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSelectChange = (
        name:
            | keyof CreateCaseModel
            | `patient_data.${keyof Patient}`
            | `specialized_investigations.${number}.${keyof SpecializedInvestigation}`
            | `examinations.${number}.${keyof Examination}`,
        value: string
    ) => {
        if (name.startsWith("patient_data.")) {
            const vitalSignKey = name.split(".")[1] as keyof Patient;
            setFormData((prev) => ({
                ...prev,
                patient_data: { ...prev.patient_data, [vitalSignKey]: value },
            }));
        } else if (name.startsWith("specialized_investigations.")) {
            const index = parseInt(name.split(".")[1]);
            const key = name.split(".")[2] as keyof SpecializedInvestigation;
            setFormData((prev) => {
                const updatedInvestigations = [...prev.specialized_investigations];
                updatedInvestigations[index] = {
                    ...updatedInvestigations[index],
                    [key]: value,
                    // handle id change by looking up the investigation name
                    investigation_id:
                        availableInvestigations.find(
                            (inv) => inv.investigation_name === value
                        )?.investigation_id || "",
                    type:
                        availableInvestigations.find(
                            (inv) => inv.investigation_name === value
                        )?.type || null,
                    result:
                        availableInvestigations.find(
                            (inv) => inv.investigation_name === value
                        )?.result || "",
                };
                return { ...prev, specialized_investigations: updatedInvestigations };
            });
        } else if (name.startsWith("examinations.")) {
            const index = parseInt(name.split(".")[1]);
            const key = name.split(".")[2] as keyof Examination;
            setFormData((prev) => {
                const updatedExaminations = [...prev.examinations];
                updatedExaminations[index] = {
                    ...updatedExaminations[index],
                    [key]: value,
                };
                return { ...prev, examinations: updatedExaminations };
            });
        } else {
            setFormData((prev) => ({
                ...prev,
                [name as keyof CreateCaseModel]: value,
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
                    frequency: "",
                    dosage: "",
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

    const handleVitalSignChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target as {
            name: keyof PatientVitalSigns;
            value: string;
        };
        setFormData((prev) => ({
            ...prev,
            patient_data: {
                ...prev.patient_data,
                vital_signs: {
                    ...prev.patient_data.vital_signs,
                    [name]: value,
                },
            },
        }));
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

    const handleAddInvestigation = () => {
        setFormData((prev) => ({
            ...prev,
            specialized_investigations: [
                ...prev.specialized_investigations,
                {
                    investigation_id: crypto.randomUUID(),
                    investigation_name: "",
                    type: null,
                    result: "",
                },
            ],
        }));
    };

    const handleInvestigationChange = (
        index: number,
        field: keyof SpecializedInvestigation,
        value: string,
        bloodTestResultName: string | null = null
    ) => {
        const newInvestigations = formData.specialized_investigations.map(
            (inv, i) => {
                if (i !== index) return inv;

                if (inv.type === InvestigationType.BLOOD_TEST && bloodTestResultName) {
                    const results = (JSON.parse(inv.result) as BloodTestResult[]).map(
                        (item) => {
                            if (item.name === bloodTestResultName) {
                                return { ...item, value };
                            }
                            return item;
                        }
                    );

                    return { ...inv, result: JSON.stringify(results) };
                }

                return { ...inv, [field]: value };
            }
        );

        setFormData((prev) => ({
            ...prev,
            specialized_investigations: newInvestigations,
        }));
    };

    const handleRemoveInvestigation = (idToRemove: string) => {
        setFormData((prev) => ({
            ...prev,
            specialized_investigations: prev.specialized_investigations.filter(
                (inv) => inv.investigation_id !== idToRemove
            ),
        }));
    };

    const generateCaseWithAI = async (
        prompt: string,
        difficulty?: string,
        category?: string
    ): Promise<CreateCaseModel> => {
        setIsGenerating(true);
        setGenerationStatus("🩺 Our medical AI is crafting your case...");

        try {
            const model: CaseGenerationRequest = {
                prompt,
                difficulty: difficulty as CaseDifficulty | undefined,
                category: category as string | undefined,
            };
            const result: CaseGenerationResponse = await llmService.generateCase(
                model
            );
            setGenerationStatus("⚡ Almost ready! Finalizing your case...");

            // Transform backend response to frontend CreateCaseModel format
            const transformedData: CreateCaseModel = {
                case_name: result.case_name || "Untitled Case",
                case_category: result.case_category || "",
                case_difficulty: result.case_difficulty || CaseDifficulty.INTERMEDIATE,
                visibility: CaseVisibility.INSTITUTION, // Default visibility for AI-generated cases
                patient_data: {
                    name: result.patient_data?.name || "John Doe",
                    age: result.patient_data?.age || 30,
                    gender: result.patient_data?.gender || Gender.OTHER,
                    height: result.patient_data?.height || "",
                    weight: result.patient_data?.weight || "",
                    chief_complaint: result.patient_data?.chief_complaint || "",
                    background: result.patient_data?.background || "",
                    instructions: result.patient_data?.instructions || "",
                    diagnosis: result.patient_data?.diagnosis || "",
                    date_of_birth: result.patient_data?.date_of_birth || "",
                    allergies: result.patient_data?.allergies || "",
                    resuscitation_status: result.patient_data?.resuscitation_status || "",
                    hospital_number: result.patient_data?.hospital_number || "",
                    vital_signs: {
                        temperature: result.patient_data?.vital_signs?.temperature || "",
                        blood_pressure:
                            result.patient_data?.vital_signs?.blood_pressure || "",
                        heart_rate: result.patient_data?.vital_signs?.heart_rate || "",
                        respiratory_rate:
                            result.patient_data?.vital_signs?.respiratory_rate || "",
                        oxygen_saturation:
                            result.patient_data?.vital_signs?.oxygen_saturation || "",
                    },
                },
                current_medications: result.current_medications,
                documentations: result.documentations || [],
                specialized_investigations: result.specialized_investigations || [],
                examinations: result.examinations || [],
                feedback_prompt: result.feedback_prompt || "",
                bleep_message: result.bleep_message || "",
                recommended_max_attempt: result.recommended_max_attempt || 10,
                recommended_max_duration: result.recommended_max_duration || 60,
                creator_id: profile?.id || "",
                institution_id:
                    profile?.profile_institutions?.[0]?.institution_id || null,
                assignments: 0,
            };

            setGenerationStatus("✅ Case ready for review!");
            return transformedData;
        } catch (error) {
            console.error("Error generating case:", error);
            setGenerationStatus("");
            throw error;
        } finally {
            setIsGenerating(false);
        }
    };

    const handleGenerateWithAI = async () => {
        if (!aiPrompt.trim()) {
            alert("Please enter a prompt for the AI.");
            return;
        }

        try {
            const generatedData = await generateCaseWithAI(
                aiPrompt,
                aiDifficulty === "auto" ? undefined : aiDifficulty || undefined,
                aiCategory === "auto" ? undefined : aiCategory || undefined
            );
            setFormData(generatedData);
            setViewMode("form");
        } catch (error) {
            console.error("Generation failed:", error);
            alert(
                `Failed to generate case: ${error instanceof Error ? error.message : "Unknown error"
                }. Please try again.`
            );
        }
    };

    const handleCreateManually = () => {
        setFormData(initialCaseData);
        setViewMode("form");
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
            formData.specialized_investigations.some(
                (inv) => !inv.investigation_name.trim() || inv.investigation_name === ""
            )
        ) {
            return {
                validationResult: false,
                validationMessage: "All investigation names are required.",
            };
        }

        let bloodTestValidation = true;

        formData.specialized_investigations.forEach((inv) => {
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
            setSaveStatus({
                type: "error",
                message: validationMessage,
            });
            return;
        }

        setIsSaving(true);
        setSaveStatus({ type: null, message: "" });

        try {
            await caseOperation.createCase(formData);

            setSaveStatus({ type: "success", message: "Case saved successfully!" });
            // Optionally reset form after successful save
            setTimeout(() => {
                setViewMode("prompt");
                setAiPrompt("");
                setAiDifficulty("auto");
                setAiCategory("");
                setFormData(initialCaseData);
                setSaveStatus({ type: null, message: "" });
                setGenerationStatus("");
                router.push("/educator/case-library");
            }, 2000);
        } catch (error) {
            console.error("Error saving case:", error);
            setSaveStatus({
                type: "error",
                message: "An unexpected error occurred. Please try again later.",
            });
        } finally {
            setIsSaving(false);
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
                    className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_2fr_auto] items-start"
                >
                    <div className="space-y-2">
                        <Label htmlFor={`inv-name-${index}`}>Name of investigation</Label>
                        <Select
                            value={
                                formData.specialized_investigations[index].investigation_name
                            }
                            onValueChange={(value) =>
                                handleSelectChange(
                                    `specialized_investigations.${index}.investigation_name`,
                                    value
                                )
                            }
                        >
                            <SelectTrigger
                                className="w-full bg-background"
                                id={`inv-name-${index}`}
                            >
                                <SelectValue
                                    placeholder="Select blood test"
                                    className="bg-background"
                                />
                            </SelectTrigger>
                            <SelectContent className="max-h-[300px] overflow-y-auto">
                                {availableInvestigations
                                    .filter(
                                        (invOption) =>
                                            // Only show Blood Test type investigations
                                            invOption.type === InvestigationType.BLOOD_TEST &&
                                            (!formData.specialized_investigations.some(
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
                                    className="bg-background"
                                    placeholder="Enter result"
                                    value={item.value}
                                    onChange={(e) =>
                                        handleInvestigationChange(
                                            index,
                                            "result",
                                            e.target.value,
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
                        variant="red"
                        size="icon"
                        onClick={() => handleRemoveInvestigation(inv.investigation_id)}
                        disabled={formData.specialized_investigations.length === 0}
                    >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Remove investigation</span>
                    </Button>
                </div>
            );
        } else {
            return (
                <div
                    key={inv.investigation_id}
                    className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_2fr_auto] items-end"
                >
                    <div className="space-y-2">
                        <Label htmlFor={`inv-name-${index}`}>Name of Investigation</Label>
                        <Select
                            value={
                                formData.specialized_investigations[index].investigation_name
                            }
                            onValueChange={(value) =>
                                handleSelectChange(
                                    `specialized_investigations.${index}.investigation_name`,
                                    value
                                )
                            }
                        >
                            <SelectTrigger
                                className="w-full bg-background"
                                id={`inv-name-${index}`}
                            >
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
                                            (!formData.specialized_investigations.some(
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
                            className="bg-background"
                            placeholder="e.g., Normal, Elevated, Positive"
                            value={inv.result}
                            onChange={(e) =>
                                handleInvestigationChange(index, "result", e.target.value)
                            }
                        />
                    </div>
                    <Button
                        variant="red"
                        size="icon"
                        onClick={() => handleRemoveInvestigation(inv.investigation_id)}
                        disabled={formData.specialized_investigations.length === 0}
                    >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Remove investigation</span>
                    </Button>
                </div>
            );
        }
    };

    if (viewMode === "prompt") {
        return (
            <EducatorProtectedRoute>
                <div className="space-y-6 p-6">
                    <header className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold">Create a new case</h1>
                            <p className="text-muted-foreground">
                                Use our AI assistant to help generate a high fidelity case for
                                your learners that you can then modify.
                            </p>
                        </div>
                    </header>
                    <Card className="bg-brand-slate-blue/5">
                        <CardHeader>
                            <CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
                                <NotebookPen className="h-6 w-6" />
                                AI case generation prompt
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Provide a detailed description of the patient scenario,
                                including key symptoms, patient demographics, or specific
                                conditions.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="aiPrompt">Your case description:</Label>
                                <Textarea
                                    id="aiPrompt"
                                    placeholder="e.g., 'A 45-year-old female with a history of asthma on salbutamol inhalers presenting with acute shortness of breath and wheezing after exposure to cold air. Their ABG shows a type 2 respiratory failure. The learner is expected to take a thorough history, perform an examintion of the patient, initiate immediate management and document their findings.'"
                                    className="min-h-[150px] bg-background"
                                    value={aiPrompt}
                                    onChange={(e) => setAiPrompt(e.target.value)}
                                    disabled={isGenerating}
                                />
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="aiDifficulty">
                                        Difficulty Level (Optional)
                                    </Label>
                                    <Select
                                        value={aiDifficulty}
                                        onValueChange={setAiDifficulty}
                                        disabled={isGenerating}
                                    >
                                        <SelectTrigger id="aiDifficulty" className="bg-background">
                                            <SelectValue placeholder="Let AI Decide" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="auto">Let AI Decide</SelectItem>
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
                                    <Label htmlFor="aiCategory">
                                        Medical Category (Optional)
                                    </Label>
                                    <Select
                                        value={aiCategory}
                                        onValueChange={setAiCategory}
                                        disabled={isGenerating}
                                    >
                                        <SelectTrigger id="aiCategory" className="bg-background">
                                            <SelectValue placeholder="Let AI Decide" />
                                        </SelectTrigger>
                                        <SelectContent className="max-h-[300px] overflow-y-auto">
                                            <SelectItem value="auto">Let AI Decide</SelectItem>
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
                                            <SelectItem value={CaseCategory.ENDOCRINE_AND_METABOLIC}>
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
                                            <SelectItem value={CaseCategory.MEDICINE_OF_OLDER_ADULT}>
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
                                            <SelectItem value={CaseCategory.TRANSPLANTATION_SURGERY}>
                                                Transplantation surgery
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {isGenerating && (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <Wand2 className="h-4 w-4 animate-spin" />
                                        <span className="text-sm text-muted-foreground">
                                            {generationStatus}
                                        </span>
                                    </div>

                                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                                        <div
                                            className="bg-brand-slate-blue h-2 rounded-full"
                                            style={{
                                                width: progressWidth,
                                                transition: "width 35s linear",
                                            }}
                                        />
                                    </div>

                                    <p className="text-xs text-muted-foreground">
                                        Hang tight! This usually takes 30-60 seconds.
                                    </p>
                                    {/*<Button variant="red" onClick={() => { }}>
										<X className="h-4 w-4" />
										<span className="">Cancel</span>
									</Button>*/}
                                </div>
                            )}
                        </CardContent>
                        <CardFooter className="flex gap-2">
                            <Button
                                onClick={handleGenerateWithAI}
                                disabled={isGenerating || !aiPrompt.trim()}
                            >
                                {isGenerating ? (
                                    <>
                                        <Wand2 className="mr-2 h-4 w-4 animate-spin" />
                                        Generating case...
                                    </>
                                ) : (
                                    <>
                                        <Wand2 className="mr-2 h-4 w-4" />
                                        Generate case with AI
                                    </>
                                )}
                            </Button>
                            <Button
                                variant="outline"
                                onClick={handleCreateManually}
                                disabled={isGenerating}
                            >
                                Create case manually
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </EducatorProtectedRoute>
        );
    }

    // Form View
    return (
        <EducatorProtectedRoute>
            <div className="space-y-6 p-6">
                <header className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Review generated case</h1>
                        <p className="text-muted-foreground">
                            Ensure all details are accurate before saving to your case.
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        onClick={() => {
                            setViewMode("prompt");
                            setGenerationStatus("");
                        }}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to AI prompt
                    </Button>
                </header>

                {isGenerating && ( // Skeleton loader for form fields while AI is "thinking" after prompt submission
                    <div className="space-y-6">
                        {[...Array(4)].map((_, i) => (
                            <Card key={i}>
                                <CardHeader>
                                    <Skeleton className="h-6 w-1/3" />
                                </CardHeader>
                                <CardContent className="grid gap-6 md:grid-cols-2">
                                    <Skeleton className="h-10 w-full" />{" "}
                                    <Skeleton className="h-10 w-full" />
                                    <Skeleton className="h-10 w-full" />{" "}
                                    <Skeleton className="h-10 w-full" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {!isGenerating && (
                    <>
                        <Card className="bg-brand-slate-blue/5">
                            <CardHeader>
                                <CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
                                    <CircleUserRound className="h-6 w-6" />
                                    Patient & case details
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Review or enter all the necessary details about the patient
                                    and case.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-6 md:grid-cols-2">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-1">
                                        <Label htmlFor="caseName">Name of case</Label>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <button
                                                    type="button"
                                                    aria-label="Case name help"
                                                    className="inline-flex items-center justify-center w-6 h-6 rounded-full text-foregound bg-background hover:bg-white/80"
                                                >
                                                    <HelpCircle className="w-4 h-4" />
                                                </button>
                                            </TooltipTrigger>
                                            <TooltipContent
                                                side="bottom"
                                                sideOffset={8}
                                                className="w-[18rem] text-sm"
                                            >
                                                This is to help you identify the case, this will not be
                                                visible to the learner.
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                    <Input
                                        id="case_name"
                                        name="case_name"
                                        placeholder="e.g., Acute Myocardial Infarction"
                                        className="bg-background"
                                        value={formData.case_name}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="caseCategory">Medical specialty</Label>
                                    <Select
                                        value={formData.case_category}
                                        onValueChange={(value) =>
                                            handleSelectChange("case_category", value)
                                        }
                                    >
                                        <SelectTrigger id="caseCategory" className="bg-background">
                                            <SelectValue placeholder="Select medical specialty" />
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
                                            <SelectItem value={CaseCategory.ENDOCRINE_AND_METABOLIC}>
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
                                            <SelectItem value={CaseCategory.MEDICINE_OF_OLDER_ADULT}>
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
                                            <SelectItem value={CaseCategory.TRANSPLANTATION_SURGERY}>
                                                Transplantation surgery
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="difficulty">Case difficulty</Label>
                                    <Select
                                        value={formData.case_difficulty}
                                        onValueChange={(value) =>
                                            handleSelectChange("case_difficulty", value)
                                        }
                                    >
                                        <SelectTrigger id="difficulty" className="bg-background">
                                            <SelectValue placeholder="Select difficulty level" />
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
                                    <Label htmlFor="visibility">Case visibility</Label>
                                    <Select
                                        value={formData.visibility}
                                        onValueChange={(value) =>
                                            handleSelectChange("visibility", value)
                                        }
                                    >
                                        <SelectTrigger id="visibility" className="bg-background">
                                            <SelectValue placeholder="Select visibility level" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={CaseVisibility.PRIVATE}>
                                                Private (Only visible to you)
                                            </SelectItem>
                                            <SelectItem value={CaseVisibility.INSTITUTION}>
                                                Institution (Visible to learners in your institution)
                                            </SelectItem>
                                            <SelectItem value={CaseVisibility.PUBLIC}>
                                                Public (Visible to all medinova learners)
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="patient_data.name">Name of patient</Label>
                                    <Input
                                        id="patient_data.name"
                                        name="patient_data.name"
                                        placeholder="e.g., John Doe"
                                        className="bg-background"
                                        value={formData.patient_data.name}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="patient_data.age">Age of patient</Label>
                                    <Input
                                        id="patient_data.age"
                                        name="patient_data.age"
                                        type="text"
                                        placeholder="e.g., 65"
                                        className="bg-background"
                                        value={formData.patient_data.age}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="patient_data.date_of_birth">
                                        Date of Birth
                                    </Label>
                                    <Input
                                        id="patient_data.date_of_birth"
                                        name="patient_data.date_of_birth"
                                        type="text"
                                        placeholder="e.g., 01/01/1980"
                                        className="bg-background"
                                        value={formData.patient_data.date_of_birth}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="patientGender">Sex of patient</Label>
                                    <Select
                                        value={formData.patient_data.gender}
                                        onValueChange={(value) =>
                                            handleSelectChange("patient_data.gender", value)
                                        }
                                    >
                                        <SelectTrigger id="patientGender" className="bg-background">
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
                                    <div className="flex items-center gap-1">
                                        <Label htmlFor="caseName">Height of patient</Label>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <button
                                                    type="button"
                                                    aria-label="Case name help"
                                                    className="inline-flex items-center justify-center w-6 h-6 rounded-full text-foregound bg-background hover:bg-white/80"
                                                >
                                                    <CircleAlert className="w-4 h-4" />
                                                </button>
                                            </TooltipTrigger>
                                            <TooltipContent
                                                side="bottom"
                                                sideOffset={8}
                                                className="w-[18rem] text-sm"
                                            >
                                                Include units (e.g., cm, inches).
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                    <Input
                                        id="patient_data.height"
                                        name="patient_data.height"
                                        placeholder="e.g., 175 cm or 5'9&quot;"
                                        className="bg-background"
                                        value={formData.patient_data.height}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-1">
                                        <Label htmlFor="caseName">Weight of patient</Label>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <button
                                                    type="button"
                                                    aria-label="Case name help"
                                                    className="inline-flex items-center justify-center w-6 h-6 rounded-full text-foregound bg-background hover:bg-white/80"
                                                >
                                                    <CircleAlert className="w-4 h-4" />
                                                </button>
                                            </TooltipTrigger>
                                            <TooltipContent
                                                side="bottom"
                                                sideOffset={8}
                                                className="w-[18rem] text-sm"
                                            >
                                                Include units (e.g., kg, stone).
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                    <Input
                                        id="patient_data.weight"
                                        name="patient_data.weight"
                                        placeholder="e.g., 80 kg or 176 lbs"
                                        className="bg-background"
                                        value={formData.patient_data.weight}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="patient_data.allergies">Allergies</Label>
                                    <Input
                                        id="patient_data.allergies"
                                        name="patient_data.allergies"
                                        placeholder="e.g., Penicillin or NKDA"
                                        className="bg-background"
                                        value={formData.patient_data.allergies}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="patient_data.resuscitation_status">
                                        Resuscitation status
                                    </Label>
                                    <Input
                                        id="patient_data.resuscitation_status"
                                        name="patient_data.resuscitation_status"
                                        placeholder="e.g., For full escalation or DNACPR"
                                        className="bg-background"
                                        value={formData.patient_data.resuscitation_status}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="patient_data.hospital_number">
                                        Hospital number
                                    </Label>
                                    <Input
                                        id="patient_data.hospital_number"
                                        name="patient_data.hospital_number"
                                        placeholder="e.g., 123456"
                                        className="bg-background"
                                        value={formData.patient_data.hospital_number}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="patient_data.chief_complaint">
                                        Patient&apos;s presenting complaint
                                    </Label>
                                    <Textarea
                                        id="patient_data.chief_complaint"
                                        name="patient_data.chief_complaint"
                                        placeholder="Describe the patient's main reason for seeking medical attention."
                                        className="bg-background"
                                        value={formData.patient_data.chief_complaint}
                                        onChange={handleInputChange}
                                        rows={3}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="patient_data.background">
                                        Patient&apos;s background history
                                    </Label>
                                    <Textarea
                                        id="patient_data.background"
                                        name="patient_data.background"
                                        placeholder="Describe the patient's background history, including social circumstances, family history, living conditions, occupation, as much detailed instructions for the simulated patient."
                                        className="bg-background"
                                        value={formData.patient_data.background}
                                        onChange={handleInputChange}
                                        rows={3}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="patient_data.instructions">
                                        Patient instructions
                                    </Label>
                                    <Textarea
                                        id="patient_data.instructions"
                                        name="patient_data.instructions"
                                        placeholder="Give the simulated patient detailed instructions on how to act during the simulation conversation."
                                        className="bg-background"
                                        value={formData.patient_data.instructions}
                                        onChange={handleInputChange}
                                        rows={3}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="patient_data.diagnosis">
                                        Patient diagnosis
                                    </Label>
                                    <Input
                                        id="patient_data.diagnosis"
                                        name="patient_data.diagnosis"
                                        placeholder="e.g., Hypertension"
                                        className="bg-background"
                                        value={formData.patient_data.diagnosis}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-brand-slate-blue/5">
                            <CardHeader>
                                <CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
                                    <PillBottle className="h-6 w-6" />
                                    Current medications
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    List all medications the patient is currently taking.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {formData.current_medications.map((med, index) => (
                                    <div
                                        key={med.id}
                                        className="relative space-y-4 p-4 border rounded-lg"
                                    >
                                        <Button
                                            variant="red"
                                            size="icon"
                                            onClick={() => handleRemoveMedication(med.id)}
                                            disabled={formData.current_medications.length === 0}
                                            className="absolute top-2 right-2"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            <span className="sr-only">Remove medication</span>
                                        </Button>
                                        <div className="space-y-4 pr-12">
                                            <div className="space-y-2">
                                                <Label htmlFor={`med-name-${index}`}>
                                                    Medication name
                                                </Label>
                                                <Input
                                                    id={`med-name-${index}`}
                                                    placeholder="e.g., Lisinopril"
                                                    className="bg-background"
                                                    value={med.name}
                                                    onChange={(e) =>
                                                        handleMedicationChange(
                                                            index,
                                                            "name",
                                                            e.target.value
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor={`med-amount-${index}`}>Dosage</Label>
                                                    <Input
                                                        id={`med-amount-${index}`}
                                                        placeholder="e.g., 10mg"
                                                        className="bg-background"
                                                        value={med.dosage}
                                                        onChange={(e) =>
                                                            handleMedicationChange(
                                                                index,
                                                                "dosage",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor={`med-route-${index}`}>Route</Label>
                                                    <Input
                                                        id={`med-route-${index}`}
                                                        placeholder="e.g., Oral, IV, Topical"
                                                        className="bg-background"
                                                        value={med.route}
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
                                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                <div className="space-y-2">
                                                    <Label htmlFor={`med-doses-${index}`}>
                                                        Frequency
                                                    </Label>
                                                    <Input
                                                        id={`med-doses-${index}`}
                                                        type="text"
                                                        placeholder="e.g., Every 8 hours"
                                                        className="bg-background"
                                                        value={med.frequency}
                                                        onChange={(e) =>
                                                            handleMedicationChange(
                                                                index,
                                                                "frequency",
                                                                e.target.value
                                                            )
                                                        }
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor={`med-duration-${index}`}>
                                                        Duration
                                                    </Label>
                                                    <Input
                                                        id={`med-duration-${index}`}
                                                        placeholder="e.g., for 7 days"
                                                        className="bg-background"
                                                        value={med.duration}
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
                                            <div className="space-y-2">
                                                <Label htmlFor={`med-instructions-${index}`}>
                                                    Special instructions
                                                </Label>
                                                <Textarea
                                                    id={`med-instructions-${index}`}
                                                    placeholder="e.g., Take with food, avoid alcohol"
                                                    className="bg-background"
                                                    value={med.instructions}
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
                                                        checked={med.prn}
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
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleAddMedication}
                                >
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Add medication
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="bg-brand-slate-blue/5">
                            <CardHeader>
                                <CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
                                    <Files className="h-6 w-6" />
                                    Documentation in health record
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Add documents such as ward rounds, referral letters, etc. for
                                    your learners to review.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {formData.documentations.map((doc, index) => (
                                    <div
                                        key={doc.id}
                                        className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr_1fr_auto] items-start"
                                    >
                                        <div className="space-y-2">
                                            <Label htmlFor={`doc-type-${index}`}>Document type</Label>
                                            <Select
                                                value={doc.type}
                                                onValueChange={(value) => {
                                                    handleDocumentationChange(index, "type", value);
                                                }}
                                            >
                                                <SelectTrigger
                                                    id={`doc-type-${index}`}
                                                    className="bg-background"
                                                >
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
                                        <div className="space-y-2">
                                            <Label htmlFor={`doc-title-${index}`}>Title</Label>
                                            <Input
                                                id={`doc-title-${index}`}
                                                className="bg-background"
                                                placeholder="e.g., Adult Ward Round"
                                                value={doc.title}
                                                onChange={(e) =>
                                                    handleDocumentationChange(
                                                        index,
                                                        "title",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor={`doc-content-${index}`}>Content</Label>
                                            <Textarea
                                                id={`doc-content-${index}`}
                                                className="bg-background"
                                                placeholder="e.g., Patient sitting in chair comfortable, speaking in full sentences. Complaining of some mild abdominal pain..."
                                                value={doc.content}
                                                onChange={(e) =>
                                                    handleDocumentationChange(
                                                        index,
                                                        "content",
                                                        e.target.value
                                                    )
                                                }
                                                rows={8}
                                            />
                                        </div>
                                        <Button
                                            variant="red"
                                            className="m-auto"
                                            size="icon"
                                            onClick={() => handleRemoveDocumentation(doc.id)}
                                            disabled={formData.documentations.length === 0}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            <span className="sr-only">Remove documentation</span>
                                        </Button>
                                    </div>
                                ))}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleAddDocumentation}
                                >
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Add new documentation
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="bg-brand-slate-blue/5">
                            <CardHeader>
                                <CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
                                    <Activity className="h-6 w-6" />
                                    Patient&apos; vital signs
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Enter the patient&apos;s current vital signs including your
                                    selected units.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-6 md:grid-cols-3">
                                <div className="space-y-2">
                                    <div className="flex flex-row items-center">
                                        <Label htmlFor="temperature">Temperature</Label>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <button
                                                    type="button"
                                                    aria-label="Case name help"
                                                    className="inline-flex items-center justify-center w-6 h-6 rounded-full text-foregound bg-background hover:bg-white/80"
                                                >
                                                    <CircleAlert className="w-4 h-4" />
                                                </button>
                                            </TooltipTrigger>
                                            <TooltipContent
                                                side="bottom"
                                                sideOffset={8}
                                                className="w-[18rem] text-sm"
                                            >
                                                Include units (e.g., °C or °F).
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                    <Input
                                        id="temperature"
                                        name="temperature"
                                        placeholder="e.g., 37°C or 98.6°F"
                                        className="bg-background"
                                        value={formData.patient_data.vital_signs.temperature}
                                        onChange={handleVitalSignChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="blood_pressure">Blood pressure</Label>
                                    <Input
                                        id="blood_pressure"
                                        name="blood_pressure"
                                        placeholder="e.g., 120/80 mmHg"
                                        className="bg-background"
                                        value={formData.patient_data.vital_signs.blood_pressure}
                                        onChange={handleVitalSignChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="heart_rate">Heart rate</Label>
                                    <Input
                                        id="heart_rate"
                                        name="heart_rate"
                                        type="text"
                                        placeholder="e.g., 72 bpm"
                                        className="bg-background"
                                        value={formData.patient_data.vital_signs.heart_rate}
                                        onChange={handleVitalSignChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="respiratory_rate">Respiratory rate</Label>
                                    <Input
                                        id="respiratory_rate"
                                        name="respiratory_rate"
                                        type="text"
                                        placeholder="e.g., 16 breaths/min"
                                        className="bg-background"
                                        value={formData.patient_data.vital_signs.respiratory_rate}
                                        onChange={handleVitalSignChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="o2">Oxygen saturation</Label>
                                    <Input
                                        id="oxygen_saturation"
                                        name="oxygen_saturation"
                                        placeholder="e.g., 98%"
                                        className="bg-background"
                                        value={formData.patient_data.vital_signs.oxygen_saturation}
                                        onChange={handleVitalSignChange}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-brand-slate-blue/5">
                            <CardHeader>
                                <CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
                                    <Stethoscope className="h-6 w-6" />
                                    Examination findings
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Describe the physical examinations relevant to the case. Any
                                    other findings will automatically be reported as normal.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {formData.examinations?.map((exam, index) => (
                                    <div
                                        key={exam.part + index}
                                        className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_2fr_auto] items-end"
                                    >
                                        <div className="space-y-2">
                                            <Label htmlFor={`exam-name-${index}`}>
                                                Name of Examination
                                            </Label>
                                            <Select
                                                value={formData.examinations[index].part}
                                                onValueChange={(value) =>
                                                    handleSelectChange(
                                                        `examinations.${index}.part`,
                                                        value
                                                    )
                                                }
                                            >
                                                <SelectTrigger
                                                    className="w-full bg-background"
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
                                                                ) || examOption === exam.part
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
                                            <Label htmlFor={`exam-findings-${index}`}>Findings</Label>
                                            <Input
                                                id={`exam-findings-${index}`}
                                                placeholder="e.g. Normal, Abnormal"
                                                className="bg-background"
                                                value={exam.findings}
                                                onChange={(e) =>
                                                    handleExaminationChange(index, e.target.value)
                                                }
                                            />
                                        </div>
                                        <Button
                                            variant="red"
                                            size="icon"
                                            onClick={() => handleRemoveExamination(index)}
                                            disabled={formData.examinations.length === 0}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            <span className="sr-only">Remove examination</span>
                                        </Button>
                                    </div>
                                ))}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleAddExamination}
                                >
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Add examination finding
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="bg-brand-slate-blue/5">
                            <CardHeader>
                                <CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
                                    <TestTube className="h-6 w-6" />
                                    Blood test results
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Enter the patient&apos;s blood test results. Any additional
                                    blood results will automatically be within normal ranges.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {formData.specialized_investigations
                                    ?.filter(
                                        (inv) =>
                                            inv.type === InvestigationType.BLOOD_TEST ||
                                            (inv.type === null &&
                                                inv.investigation_name === "" &&
                                                inv.investigation_id.startsWith("blood_"))
                                    )
                                    .map((inv) => {
                                        // Get the original index from the full array
                                        const originalIndex =
                                            formData.specialized_investigations.findIndex(
                                                (item) => item.investigation_id === inv.investigation_id
                                            );
                                        return getInvestigationForm(
                                            inv,
                                            originalIndex,
                                            "blood_test"
                                        );
                                    })}
                                {formData.specialized_investigations?.filter(
                                    (inv) =>
                                        inv.type === InvestigationType.BLOOD_TEST ||
                                        (inv.type === null &&
                                            inv.investigation_name === "" &&
                                            inv.investigation_id.startsWith("blood_"))
                                ).length === 0 && (
                                        <p className="text-sm text-muted-foreground">
                                            No blood tests added yet. Click &quot;Add blood test
                                            result&quot; below.
                                        </p>
                                    )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setFormData((prev) => ({
                                            ...prev,
                                            specialized_investigations: [
                                                ...prev.specialized_investigations,
                                                {
                                                    investigation_id: "blood_" + crypto.randomUUID(),
                                                    investigation_name: "",
                                                    type: null,
                                                    result: "",
                                                },
                                            ],
                                        }));
                                    }}
                                >
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Add blood test result
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="bg-brand-slate-blue/5">
                            <CardHeader>
                                <CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
                                    <Microscope className="h-6 w-6" />
                                    Investigation reports
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Enter the patient&apos;s investigation results (including
                                    radiology reports). All other investigations will
                                    automatically be reported as normal.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {formData.specialized_investigations
                                    ?.filter(
                                        (inv) =>
                                            inv.type === InvestigationType.IMAGING ||
                                            inv.type === InvestigationType.DEFAULT ||
                                            (inv.type === null &&
                                                inv.investigation_name === "" &&
                                                !inv.investigation_id.startsWith("blood_"))
                                    )
                                    .map((inv) => {
                                        // Get the original index from the full array
                                        const originalIndex =
                                            formData.specialized_investigations.findIndex(
                                                (item) => item.investigation_id === inv.investigation_id
                                            );
                                        return getInvestigationForm(
                                            inv,
                                            originalIndex,
                                            "specialized"
                                        );
                                    })}
                                {formData.specialized_investigations?.filter(
                                    (inv) =>
                                        inv.type === InvestigationType.IMAGING ||
                                        inv.type === InvestigationType.DEFAULT ||
                                        (inv.type === null &&
                                            inv.investigation_name === "" &&
                                            !inv.investigation_id.startsWith("blood_"))
                                ).length === 0 && (
                                        <p className="text-sm text-muted-foreground">
                                            No investigation reports added yet. Click &quot;Add
                                            investigation report&quot; below.
                                        </p>
                                    )}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleAddInvestigation}
                                >
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Add investigation report
                                </Button>
                            </CardContent>
                        </Card>

                        <Card className="bg-brand-slate-blue/5">
                            <CardHeader>
                                <CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
                                    <Clock className="h-6 w-6" />
                                    Recommended session attempts and case duration
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    This can be later changed for individual classes.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="recommended_attempts">
                                        Recommended number of attempts
                                    </Label>
                                    <Input
                                        id="recommended_attempts"
                                        name="recommended_attempts"
                                        type="number"
                                        placeholder="e.g., 3"
                                        className="bg-background"
                                        value={formData.recommended_max_attempt}
                                        onChange={handleInputChange}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="recommended_duration">
                                        Recommended max case duration (in minutes)
                                    </Label>
                                    <Input
                                        id="recommended_duration"
                                        name="recommended_duration"
                                        type="number"
                                        placeholder="e.g., 30"
                                        className="bg-background"
                                        value={formData.recommended_max_duration}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card></Card>

                        <Card className="bg-brand-slate-blue/5">
                            <CardHeader>
                                <CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
                                    <Bell className="h-6 w-6" />
                                    Case prompt
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    This message will be shown to learners when they start the
                                    case, simulating a bleep notification. Use this to explain the
                                    task and expected actions for the learner.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Textarea
                                    id="bleep_message"
                                    name="bleep_message"
                                    placeholder="Example: 'Doctor, can you come to review the patient? They are deteriorating and need your assessment...'"
                                    className="min-h-[100px] bg-background"
                                    value={formData.bleep_message}
                                    onChange={handleInputChange}
                                />
                            </CardContent>
                        </Card>

                        <Card className="bg-brand-slate-blue/5">
                            <CardHeader>
                                <CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
                                    <ChartLine className="h-6 w-6" />
                                    Feedback criteria
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Provide a detailed prompt for the feedback LLM. This will
                                    guide the AI in generating simulated case feedback and results
                                    for learners. Use as much detail as possible.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Textarea
                                    id="feedback_prompt"
                                    name="feedback_prompt"
                                    placeholder="Example: 'Evaluate the learner's diagnostic accuracy...'"
                                    className="min-h-[150px] bg-background"
                                    value={formData.feedback_prompt}
                                    onChange={handleInputChange}
                                />
                            </CardContent>
                            <CardFooter className="flex flex-col gap-4">
                                {saveStatus.type && (
                                    <div
                                        className={`flex items-center gap-2 p-3 rounded-md ${saveStatus.type === "success"
                                                ? "bg-green-50 text-green-700 border border-green-200"
                                                : "bg-red-50 text-red-700 border border-red-200"
                                            }`}
                                    >
                                        {saveStatus.type === "success" ? (
                                            <CheckCircle className="h-4 w-4" />
                                        ) : (
                                            <AlertCircle className="h-4 w-4" />
                                        )}
                                        <span className="text-sm">{saveStatus.message}</span>
                                    </div>
                                )}
                                <div className="flex justify-end gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setViewMode("prompt");
                                            setSaveStatus({ type: null, message: "" });
                                            setGenerationStatus("");
                                        }}
                                        disabled={isSaving}
                                    >
                                        Edit AI prompt & regenerate
                                    </Button>
                                    <Button
                                        onClick={handleSaveCase}
                                        disabled={
                                            isSaving || !checkFormDataValidity().validationResult
                                        }
                                    >
                                        {isSaving ? (
                                            <>
                                                <Save className="mr-2 h-4 w-4 animate-pulse" />
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="mr-2 h-4 w-4" />
                                                Save Case
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </CardFooter>
                        </Card>
                    </>
                )}
            </div>
        </EducatorProtectedRoute>
    );
}
