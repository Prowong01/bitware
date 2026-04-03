"use client";

// React hooks
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

// UI Components
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Icons
import {
	CheckCircle,
	X,
	Bell,
	MessageCircleMore,
	Stethoscope,
	Files,
	Microscope,
	Pill,
} from "lucide-react";

// Simulation Components
import { PatientChat } from "./patient-chat";
import { InvestigationPanel } from "./investigation-panel";
import { PatientInfo } from "./patient-info";
import { PatientVitals } from "./patient-vitals";
import { BleepModal } from "./bleep-modal";
import DocumentPanel from "./document-panel";
import ExaminationPanel from "./examination-panel";
import { MedicationPanel } from "./medication-panel";
import {
	SimulationStatusModal,
	SimulationStatusType,
} from "./simulation-status-modal";

// Models
import { Examination, Medication, Patient } from "@/lib/models/case-model";
import {
	ChatMessage,
	Documentation,
	PatientSimulationRequest,
	SessionCompletionRequest,
	SessionModel,
} from "@/lib/models/session-model";
import { SimulationInvestigationResult } from "@/lib/models/investigation-model";

// Enums
import {
	CaseVisibility,
	InvestigationStatus,
	InvestigationType,
	Sender,
	SessionCompletionStatus,
} from "@/lib/models/enum";

// Services & Contexts
import { LLMService } from "@/lib/services/llm-service";
import { useUser } from "@/contexts/user-context";
import { createClient } from "@/lib/supabase/client";

interface MedicalSimulationProps {
	caseData: any;
	sessionData: SessionModel | null;
	sessionId?: string;
}

const llmService = new LLMService();
const supabase = createClient();

export default function MedicalSimulation({
	caseData,
	sessionData,
	sessionId,
}: MedicalSimulationProps) {
	const { profile } = useUser();
	const router = useRouter();
	// Note: Data service operations are handled through API calls now
	// instead of direct database access from the client

	// Convert case data to patient format
	const patient: Patient = {
		name: caseData.patient_data?.name || "Unknown Patient",
		age: caseData.patient_data?.age || 0,
		gender: caseData.patient_data?.gender || "N/A",
		height: caseData.patient_data?.height || "N/A",
		weight: caseData.patient_data?.weight || "N/A",
		chief_complaint:
			caseData.patient_data?.chiefComplaint || "No presenting complaint provided",
		background:
			caseData.patient_data?.chiefComplaint || "No background history provided",
		instructions:
			caseData.patient_data?.instructions || "No patient instructions provided",
		diagnosis:
			caseData.patient_data?.diagnosis || "No diagnosis provided",
		date_of_birth: caseData.patient_data?.date_of_birth || "N/A",
		allergies: caseData.patient_data?.allergies || "N/A",
		resuscitation_status:
			caseData.patient_data?.resuscitation_status || "Full escalation",
		hospital_number: caseData.patient_data?.hospital_number || "N/A",
		vital_signs: {
			temperature: caseData.patient_data?.vital_signs?.temperature || 98.6,
			blood_pressure:
				caseData.patient_data?.vital_signs?.blood_pressure || "120/80",
			heart_rate: caseData.patient_data?.vital_signs?.heart_rate || 72,
			respiratory_rate:
				caseData.patient_data?.vital_signs?.respiratory_rate || 16,
			oxygen_saturation:
				caseData.patient_data?.vital_signs?.oxygen_saturation || 98,
		},
	};

	// Initialize chat messages from session data or generate dynamic first message
	const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
		if (
			sessionData?.conversation_log &&
			sessionData.conversation_log.length > 0
		) {
			return sessionData.conversation_log;
		}
		// If there's a predefined initial message, use it
		if (caseData.patient_data?.initial_message) {
			return [
				{
					id: "1",
					sender: Sender.PATIENT,
					message: caseData.patient_data.initial_message,
					timestamp: new Date().toISOString(),
				},
			];
		}
		// Otherwise, start with empty array - we'll generate dynamic message after component mounts
		return [];
	});

	// State to track if we need to generate a dynamic first message
	const [needsDynamicMessage, setNeedsDynamicMessage] = useState(() => {
		const hasExistingConversation =
			sessionData?.conversation_log && sessionData.conversation_log.length > 0;
		const hasPredefinedMessage = !!caseData.patient_data?.initial_message;
		return !hasExistingConversation && !hasPredefinedMessage;
	});
	// Initialize investigations and prescriptions from session data
	const [documents, setDocuments] = useState<Documentation[]>(() => {
		if (sessionData?.actions && sessionData.actions.documentations) {
			return sessionData.actions.documentations || [];
		}

		return caseData.documentations || [];
	});
	const [selectedDocument, setSelectedDocument] =
		useState<Documentation | null>(
			documents.length > 0 ? documents[documents.length - 1] : null
		);
	const [examinations, setExaminations] = useState<Examination[]>(() => {
		return sessionData?.actions?.examinations || [];
	});
	const [investigations, setInvestigations] = useState<
		SimulationInvestigationResult[]
	>(() => {
		return sessionData?.actions?.investigations || [];
	});
	const [medications, setMedications] = useState<Medication[]>(() => {
		if (sessionData?.actions) {
			return sessionData.actions.medications || [];
		}

		return caseData.current_medications || [];
	});
	const [activeTab, setActiveTab] = useState("documents");
	const [activeLeftTab, setActiveLeftTab] = useState("chats");
	const [isLoadingResponse, setIsLoadingResponse] = useState(false);
	const [isAutoAbandoned, setIsAutoAbandoned] = useState(false);
	const [isBleepModalOpen, setIsBleepModalOpen] = useState(false);
	const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
	const [statusModalType, setStatusModalType] =
		useState<SimulationStatusType>("loading");
	// Check if timer was already started by checking is_new field
	const isSessionAlreadyStarted = sessionData?.is_new === false;

	const [hasShownInitialBleep, setHasShownInitialBleep] = useState(
		isSessionAlreadyStarted
	);
	const [isTimerActive, setIsTimerActive] = useState(isSessionAlreadyStarted);

	// Initialize timing based on session data
	const [startTime, setStartTime] = useState<Date | null>(() => {
		// Use start_time if it exists (timer has been started)
		if (sessionData?.start_time) {
			return new Date(sessionData.start_time);
		}
		// For new sessions, start time will be set when bleep modal closes
		return null;
	});
	const [elapsedTime, setElapsedTime] = useState<number>(() => {
		// If timer was already started, calculate elapsed time from start_time
		if (isSessionAlreadyStarted && sessionData?.start_time) {
			const sessionStart = new Date(sessionData.start_time);
			const now = new Date();
			return Math.floor((now.getTime() - sessionStart.getTime()) / 1000);
		}
		// For new sessions or timer not yet started, show 00:00
		return 0;
	});
	const [maxDuration] = useState<number>(sessionData.max_duration || 45); // 45 minutes max - TODO: get from case assignment
	const [isSubmitted, setIsSubmitted] = useState<boolean>(
		sessionData?.completed_at !== null
	);

	// Auto-show bleep modal on load (always, regardless of whether there's a message)
	useEffect(() => {
		if (!hasShownInitialBleep) {
			// Show bleep modal immediately on page load
			setIsBleepModalOpen(true);
			setHasShownInitialBleep(true);
		}
	}, []);

	// Generate dynamic first message if needed
	useEffect(() => {
		const generateFirstMessage = async () => {
			if (needsDynamicMessage) {
				try {
					const response = await llmService.generateFirstMessage({
						case_id: caseData.id,
					});

					if (response.first_message) {
						const dynamicMessage = {
							id: "1",
							sender: Sender.PATIENT,
							message: response.first_message,
							timestamp: new Date().toISOString(),
						};
						setChatMessages([dynamicMessage]);
						console.log(
							"Generated dynamic first message with personality traits:",
							response.personality_traits
						);
					}
				} catch (error) {
					console.error("Error generating dynamic first message:", error);
					// Fallback to default message
					const fallbackMessage = {
						id: "1",
						sender: Sender.PATIENT,
						message:
							"Hello doctor, how can I help you understand my condition?",
						timestamp: new Date().toISOString(),
					};
					setChatMessages([fallbackMessage]);
				} finally {
					setNeedsDynamicMessage(false);
				}
			}
		};

		if (sessionData.actions == null) {
		}

		generateFirstMessage();
	}, [needsDynamicMessage, caseData.id]);

	// Timer effect
	useEffect(() => {
		if (!isTimerActive || !startTime) return;

		const timer = setInterval(() => {
			const now = new Date();
			const elapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
			setElapsedTime(elapsed);

			// Auto-submit case when time limit is exceeded
			if (elapsed >= maxDuration * 60 && !isSubmitted && !isAutoAbandoned) {
				setIsAutoAbandoned(false);
				setIsSubmitted(true);

				// Call completion API to mark session as timed out
				const handleTimeout = async () => {
					try {
						if (sessionId) {
							const completionData: SessionCompletionRequest = {
								session_id: sessionId,
								status: SessionCompletionStatus.SUBMITTED,
								duration_minutes: Math.floor(elapsed / 60),
								investigations: investigations.map((inv) => ({
									investigation_id: inv.investigation_id,
									status: inv.status,
									type: inv.type || null,
									results: inv.results || "",
									ordered_at: new Date().toISOString(),
									completed_at: inv.completed_at || null,
								})),
								medications: medications,
							};

							await llmService.completeSession(completionData);

							const result = await llmService.scoreSession({
								session_id: sessionId,
							});

							console.log("Session timed out, submitted and scored:", result);
							setIsSubmitted(true);
							// console.log("Session timed out and saved:", result);
						}
					} catch (error) {
						console.error("Failed to save timed out session:", error);
					}
				};

				setStatusModalType("loading");
				setIsStatusModalOpen(true);

				// Call the timeout handler
				handleTimeout();

				// Show timeout modal
				setStatusModalType("timeout");

				setTimeout(() => {
					setIsStatusModalOpen(false);
					if (caseData.visibility === CaseVisibility.PUBLIC) {
						router.push(`/student/session-history/${sessionData.id}/review`);
					} else {
						router.push(`/student/session-history`);
					}
				}, 3000);
			}
		}, 1000);

		return () => clearInterval(timer);
	}, [
		startTime,
		isSubmitted,
		maxDuration,
		isAutoAbandoned,
		router,
		isTimerActive,
	]);

	const handleSendMessage = async (message: string) => {
		// Add student message
		const studentMessage: ChatMessage = {
			id: Date.now().toString(),
			sender: Sender.STUDENT,
			message,
			timestamp: new Date().toISOString(),
		};
		const newMessages = [...chatMessages, studentMessage];
		setChatMessages(newMessages);

		// Set loading state
		setIsLoadingResponse(true);

		// Get patient response from backend API
		if (sessionId) {
			try {
				const model: PatientSimulationRequest = {
					session_id: sessionId,
					message: message,
				};
				const response = await llmService.simulatePatientChat(model);
				const patientResponse: ChatMessage = {
					id: response.conversation_id || (Date.now() + 1).toString(),
					sender: Sender.PATIENT,
					message: response.patient_response,
					timestamp: response.timestamp,
				};
				const updatedMessages = [...newMessages, patientResponse];
				setChatMessages(updatedMessages);
			} catch (error) {
				console.error("Failed to get patient response:", error);
				// Fallback to mock response on error
				const patientResponse: ChatMessage = {
					id: (Date.now() + 1).toString(),
					sender: Sender.PATIENT,
					message:
						"I'm sorry, I'm having trouble responding right now. Please try again.",
					timestamp: new Date().toISOString(),
				};
				const updatedMessages = [...newMessages, patientResponse];
				setChatMessages(updatedMessages);
			}
		} else {
			// Fallback to mock response if no session ID
			setTimeout(async () => {
				const patientResponse: ChatMessage = {
					id: (Date.now() + 1).toString(),
					sender: Sender.PATIENT,
					message: generatePatientResponse(),
					timestamp: new Date().toISOString(),
				};
				const updatedMessages = [...newMessages, patientResponse];
				setChatMessages(updatedMessages);
			}, 1000);
		}

		// Clear loading state
		setIsLoadingResponse(false);
	};

	const generatePatientResponse = (): string => {
		// Simple mock responses - in real app, this would use OpenAI
		const responses = [
			"The pain is sharp and gets worse when I take deep breaths. It's right here in my chest.",
			"It started suddenly while I was at work. I thought it might be stress at first.",
			"Yes, I do have high blood pressure and diabetes. I take medications for both.",
			"The pain is about a 7 out of 10. It's really concerning me.",
			"No, I haven't had anything like this before. That's why I'm worried.",
		];
		return responses[Math.floor(Math.random() * responses.length)];
	};

	const handleAddDocumentation = () => {
		const newDocumentation: Documentation = {
			id: `doc-${Date.now()}`,
			type: "Adult Ward Round",
			title: "Adult Ward Round",
			content: "",
			created_at: null,
			author: profile?.user_details.full_name || "Unknown",
			is_draft: true,
		};

		const updatedDocumentations = [...documents, newDocumentation];
		setDocuments(updatedDocumentations);

		if (sessionId) {
			try {
				const saveDocumentationData = async () => {
					await llmService.saveData({
						session_id: sessionId,
						documentations: updatedDocumentations,
					});
				};

				saveDocumentationData();

				const logDocumentationAction = async () => {
					await llmService.logSessionAction({
						session_id: sessionId,
						action_log: {
							action: "add_documentation",
							details: {
								documentation: newDocumentation,
							},
							timestamp: new Date().toISOString(),
						},
					});
				};

				logDocumentationAction();

				setSelectedDocument(newDocumentation);
			} catch (error) {
				console.error("Failed to save new documentation:", error);
			}
		}
	};

	const handleSelectDocument = (docId: string) => {
		const selectedDoc = documents.find((doc) => doc.id === docId) || null;
		setSelectedDocument(selectedDoc);
	};

	const handleDocumentTypeSelect = (value) => {
		if (selectedDocument) {
			setSelectedDocument((prev) => ({
				...prev,
				title: value,
				type: value,
			}));
		}
	};

	const handleDocumentationInputChange = (name, value) => {
		if (selectedDocument) {
			setSelectedDocument((prev) => ({
				...prev,
				[name]: value,
			}));
		}
	};

	const handleCancelDocumentation = (docId: string) => {
		const documentToDelete = documents.find((doc) => doc.id === docId);
		const updatedDocumentations = documents.filter((doc) => doc.id !== docId);
		setDocuments(updatedDocumentations);

		if (sessionId) {
			try {
				const saveDocumentationData = async () => {
					await llmService.saveData({
						session_id: sessionId,
						documentations: updatedDocumentations,
					});
				};
				saveDocumentationData();

				const logDocumentationAction = async () => {
					await llmService.logSessionAction({
						session_id: sessionId,
						action_log: {
							action: "remove_documentation",
							details: {
								documentation: documentToDelete,
							},
							timestamp: new Date().toISOString(),
						},
					});
				};

				logDocumentationAction();

				setSelectedDocument(documents.length > 0 ? documents[0] : null);
			} catch (error) {
				console.error("Failed to update documentation data:", error);
			}
		}
	};

	const handleSaveDocumentation = (updatedDoc: Documentation) => {
		const updatedDocumentations = documents.map((doc) =>
			doc.id === updatedDoc.id ? updatedDoc : doc
		);
		setDocuments(updatedDocumentations);
		setSelectedDocument(updatedDoc);
		if (sessionId) {
			try {
				const saveDocumentationData = async () => {
					await llmService.saveData({
						session_id: sessionId,
						documentations: updatedDocumentations,
					});
				};
				saveDocumentationData();

				const logDocumentationAction = async () => {
					await llmService.logSessionAction({
						session_id: sessionId,
						action_log: {
							action: "save_documentation",
							details: {
								documentation: updatedDoc,
							},
							timestamp: new Date().toISOString(),
						},
					});
				};

				logDocumentationAction();
			} catch (error) {
				console.error("Failed to update documentation data:", error);
			}
		}
	};

	const handleRecordExamination = (part: string) => {
		const finding =
			caseData.examinations?.find((exam: Examination) => exam.part === part)
				?.findings || "Normal";
		const newExaminations = [...examinations, { part, findings: finding }];
		setExaminations(newExaminations);

		if (sessionId) {
			try {
				const saveExaminationData = async () => {
					await llmService.saveData({
						session_id: sessionId,
						examinations: newExaminations,
					});
				};
				saveExaminationData();

				const logExaminationAction = async () => {
					await llmService.logSessionAction({
						session_id: sessionId,
						action_log: {
							action: "record_examination",
							details: {
								examination: { part, findings: finding },
							},
							timestamp: new Date().toISOString(),
						},
					});
				};

				logExaminationAction();
			} catch (error) {
				console.error("Failed to update examination data:", error);
			}
		}
	};

	const handleOrderInvestigation = (
		investigationId: string,
		investigationName: string,
		investigationResult: string,
		investigationType: InvestigationType
	) => {
		const newResult: SimulationInvestigationResult = {
			investigation_id: investigationId,
			status: InvestigationStatus.COMPLETED,
			type: investigationType,
			results: investigationResult,
			ordered_at: new Date().toISOString(),
			completed_at: undefined,
		};
		const updatedInvestigations = [...investigations, newResult];
		setInvestigations(updatedInvestigations);

		// Save investigation state
		if (sessionId) {
			try {
				const saveInvestigationData = async () => {
					const investigationData = updatedInvestigations.map((inv) => ({
						investigation_id: inv.investigation_id,
						status: inv.status,
						type: inv.type || null,
						results: investigationResult || "",
						ordered_at: new Date().toISOString(),
						completed_at: inv.completed_at || null,
					}));

					const result = await llmService.saveData({
						session_id: sessionId,
						investigations: investigationData,
					});

					await llmService.logSessionAction({
						session_id: sessionId,
						action_log: {
							action: "order_investigation",
							details: {
								investigation: investigationName,
								result: investigationResult,
							},
							timestamp: new Date().toISOString(),
						},
					});

					console.log("Investigation state saved:", result);
				};

				saveInvestigationData();
			} catch (error) {
				console.error("Failed to save investigation state:", error);
			}
		}

		// Simulate investigation completion
		// setTimeout(() => {
		// 	const completedInvestigations = updatedInvestigations.map((inv) =>
		// 		inv.investigation_id === investigationId
		// 			? {
		// 					...inv,
		// 					status: InvestigationStatus.COMPLETED,
		// 					results: investigationResult,
		// 					completed_at: new Date().toISOString(),
		// 			  }
		// 			: inv
		// 	);
		// 	setInvestigations(completedInvestigations);

		// 	// Save completed investigation state
		// 	if (sessionId) {
		// 		try {
		// 			const saveCompletedInvestigationData = async () => {
		// 				const investigationData = completedInvestigations.map((inv) => ({
		// 					investigation_id: inv.investigation_id,
		// 					status: inv.status,
		// 					type: inv.type || null,
		// 					results: inv.results || "",
		// 					ordered_at: new Date().toISOString(),
		// 					completed_at: inv.completed_at || null,
		// 				}));

		// 				const result = await llmService.saveData({
		// 					session_id: sessionId,
		// 					investigations: investigationData,
		// 				});

		// 				console.log("Completed investigation state saved:", result);
		// 			};

		// 			saveCompletedInvestigationData();
		// 		} catch (error) {
		// 			console.error("Failed to save investigation state:", error);
		// 		}
		// 	}
		// }, 3000);
	};

	const handleAddMedication = (medication: Medication) => {
		const updatedMedications = [...medications, medication];
		setMedications(updatedMedications);

		// Save medication state
		if (sessionId) {
			try {
				const saveMedicationData = async () => {
					const medicationData: Medication[] = updatedMedications.map(
						(med) => ({
							id: med.id,
							name: med.name,
							dosage: med.dosage,
							frequency: med.frequency,
							route: med.route,
							duration: med.duration || "",
							instructions: med.instructions || "",
							prn: med.prn || false,
						})
					);

					const result = await llmService.saveData({
						session_id: sessionId,
						medications: medicationData,
					});

					await llmService.logSessionAction({
						session_id: sessionId,
						action_log: {
							action: "prescribe_medication",
							details: {
								medication: medication,
							},
							timestamp: new Date().toISOString(),
						},
					});

					console.log("Prescription state saved:", result);
				};

				saveMedicationData();
			} catch (error) {
				console.error("Failed to save medication state:", error);
			}
		}
	};

	const handleRemoveMedication = (medication: Medication) => {
		const updatedMedications = medications.filter(
			(med) => med.id !== medication.id
		);
		setMedications(updatedMedications);

		// Save removed medication state
		if (sessionId) {
			try {
				const saveRemovedMedicationData = async () => {
					const medicationData = updatedMedications.map((med) => ({
						id: med.id,
						name: med.name,
						dosage: med.dosage,
						frequency: med.frequency,
						route: med.route,
						duration: med.duration || "N/A",
						instructions: med.instructions || "Unknown",
						prn: med.prn || false,
					}));

					const result = await llmService.saveData({
						session_id: sessionId,
						medications: medicationData,
					});

					await llmService.logSessionAction({
						session_id: sessionId,
						action_log: {
							action: "remove_medication",
							details: {
								medication: medication,
							},
							timestamp: new Date().toISOString(),
						},
					});

					console.log("Removed medication state saved:", result);
				};

				saveRemovedMedicationData();
			} catch (error) {
				console.error("Failed to save removed medication state:", error);
			}
		}
	};

	const formatTime = (seconds: number): string => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins.toString().padStart(2, "0")}:${secs
			.toString()
			.padStart(2, "0")}`;
	};

	const handleSubmitCase = () => {
		// Show confirmation modal
		setStatusModalType("confirm-submit");
		setIsStatusModalOpen(true);
	};

	const confirmSubmitCase = async () => {
		// Show loading modal
		setStatusModalType("loading");
		setIsSubmitted(true);

		try {
			// Call completion API to save final session data
			if (sessionId) {
				const completionData: SessionCompletionRequest = {
					session_id: sessionId,
					status: SessionCompletionStatus.SUBMITTED,
					duration_minutes: Math.floor(elapsedTime / 60),
					investigations: investigations.map((inv) => ({
						investigation_id: inv.investigation_id,
						status: inv.status,
						type: inv.type || null,
						results: inv.results || "",
						ordered_at: new Date().toISOString(),
						completed_at: inv.completed_at || null,
					})),
					medications: medications,
				};

				await llmService.completeSession(completionData);

				const result = await llmService.scoreSession({ session_id: sessionId });

				console.log("Session submitted and scored:", result);
				setIsSubmitted(true);
			}
		} catch (error) {
			console.error("Failed to complete session:", error);
			// Still show success message but log the error
		}

		// Show success modal
		setStatusModalType("submitted");

		// Navigate back to session history after delay
		setTimeout(() => {
			setIsStatusModalOpen(false);
			if (caseData.visibility === CaseVisibility.PUBLIC) {
				router.push(`/student/session-history/${sessionData.id}/review`);
			} else {
				router.push(`/student/session-history`);
			}
		}, 3000);
	};

	const cancelSubmitCase = () => {
		setIsStatusModalOpen(false);
	};

	const handleAbandonCase = () => {
		// Show confirmation modal
		setStatusModalType("confirm-abandon");
		setIsStatusModalOpen(true);
	};

	const confirmAbandonCase = async () => {
		// Show loading modal
		setStatusModalType("loading");
		setIsSubmitted(true);

		try {
			// Call completion API to save abandonment data
			if (sessionId) {
				const completionData: SessionCompletionRequest = {
					session_id: sessionId,
					status: SessionCompletionStatus.ABANDONED,
					duration_minutes: Math.floor(elapsedTime / 60),
					investigations: investigations.map((inv) => ({
						investigation_id: inv.investigation_id,
						status: inv.status,
						type: inv.type || null,
						results: inv.results || "",
						ordered_at: new Date().toISOString(),
						completed_at: inv.completed_at || null,
					})),
					medications: medications,
				};

				const result = await llmService.completeSession(completionData);

				console.log("Session abandoned and saved:", result);
			}
		} catch (error) {
			console.error("Failed to save abandoned session:", error);
			// Still proceed with abandon flow
		}

		// Show abandoned modal
		setStatusModalType("abandoned");

		// Navigate back to student dashboard after delay
		setTimeout(() => {
			setIsStatusModalOpen(false);
			router.push("/student/dashboard");
		}, 3000);
	};

	const cancelAbandonCase = () => {
		setIsStatusModalOpen(false);
	};

	const isTimeUp = elapsedTime >= maxDuration * 60;
	const timeRemaining = Math.max(0, maxDuration * 60 - elapsedTime);

	return (
		<div className="h-screen w-screen bg-brand-teal p-2 overflow-x-hidden overflow-y-auto">
			<div className="flex flex-col w-full h-full max-h-full gap-2">
				<div className="flex flex-col gap-2">
					<div className="grid grid-cols-1 md:grid-cols-6 gap-2">
						{/* Left Column: Bleep + Timer */}
						<div className="flex col-span-2 gap-2">
							{/* Bleep Button */}
							<Card
								className="flex items-center justify-center p-4 cursor-pointer transition-colors hover:bg-brand-red group"
								onClick={() => setIsBleepModalOpen(true)}
							>
								<div className="flex flex-col items-center gap-2">
									<div className="text-lg font-bold group-hover:text-white transition-colors">
										Bleep
									</div>
									<div className="p-3 bg-brand-teal rounded-full group-hover:bg-white/20 transition-colors">
										<Bell className="h-6 w-6 group-hover:text-white transition-colors" />
									</div>
								</div>
							</Card>

							{/* Timer Display */}
							<Card className="flex p-2 items-center justify-center w-full">
								<div className="flex flex-col items-center gap-2 justify-center">
									{/*<div className="flex flex-row gap-2 items-center justify-center">
										<Clock className="h-5 w-5" />
										<div>
											<p className="font-bold text-lg">Time elapsed</p>
										</div>
									</div>*/}
									<p
										className={`text-3xl font-[900] font-mono ${isTimeUp ? "text-red-600" : "text-brand-slate-blue"
											}`}
									>
										{formatTime(elapsedTime)}
									</p>
									<div className="text-center">
										<p className="text-gray-500">
											Time limit:&nbsp;{formatTime(maxDuration * 60)}
										</p>
										<p
											className={`text-xs ${isTimeUp ? "text-red-600" : "text-gray-500"
												}`}
										>
											{isTimeUp
												? "Time Up!"
												: /*`${formatTime(timeRemaining)} remaining`*/ ""}
										</p>
									</div>
									{/* Action Buttons */}
									<div className="flex gap-3">
										<Button
											onClick={handleAbandonCase}
											disabled={isSubmitted}
											size="lg"
											variant="destructive"
											className="bg-brand-red hover:bg-red-500"
										>
											<X className="h-4 w-4 mr-2" />
											Abandon
										</Button>
										<Button
											onClick={handleSubmitCase}
											disabled={isSubmitted}
											size="lg"
											className={`${isSubmitted
												? "bg-green-600"
												: isTimeUp
													? "bg-brand-red hover:bg-red-500"
													: "bg-brand-slate-blue/80 hover:bg-brand-slate-blue"
												}`}
										>
											{isSubmitted ? (
												<>
													<CheckCircle className="h-4 w-4 mr-2" />
													Submitted
												</>
											) : (
												<>
													<CheckCircle className="h-4 w-4 mr-2" />
													{isTimeUp ? "Submit (Time Up)" : "Submit"}
												</>
											)}
										</Button>
									</div>
								</div>
							</Card>
						</div>

						{/* Patient Information Panel */}
						<div className="flex col-span-3">
							<PatientInfo patient={patient} />
						</div>

						{/* Patient Vitals Panel */}
						<div className="flex col-span-1">
							<PatientVitals patient={patient} />
						</div>
					</div>

					{/* needs formatting for new design */}
					{isTimeUp && !isSubmitted && (
						<div className="p-3 bg-red-50 border border-red-200 rounded-lg">
							<p className="text-red-800 text-sm font-medium">
								⚠️ Time limit reached! Case will be automatically abandoned
								shortly. Submit now if you want scoring.
							</p>
						</div>
					)}
				</div>

				{/* Main Simulation Area */}
				<div className="flex grid grid-cols-1 md:grid-cols-12 h-full min-h-0 overflow-hidden flex-row gap-2">
					<Card className="flex flex-1 p-3 col-span-3 min-h-0">
						<Tabs
							className="w-full h-full flex flex-col"
							value={activeLeftTab}
							onValueChange={setActiveLeftTab}
						>
							<TabsList className="grid w-full grid-cols-2">
								<TabsTrigger value="chats" className="font-bold">
									<MessageCircleMore className="stroke-2" />
									History
								</TabsTrigger>
								<TabsTrigger value="examinations" className="font-bold">
									<Stethoscope className="stroke-2" />
									Examination
								</TabsTrigger>
							</TabsList>
							<div className="flex-1 min-h-0 mt-2">
								<TabsContent
									value="chats"
									className="h-full min-h-0 overflow-auto"
								>
									<PatientChat
										messages={chatMessages}
										onSendMessage={handleSendMessage}
										isLoading={isLoadingResponse}
									/>
								</TabsContent>

								<TabsContent
									value="examinations"
									className="h-full min-h-0 overflow-auto p-0 m-0"
								>
									<ExaminationPanel
										examinations={examinations}
										onRecordExamination={handleRecordExamination}
									></ExaminationPanel>
								</TabsContent>
							</div>
						</Tabs>
					</Card>
					<div className="flex flex-col flex-1 md:col-span-9 min-h-0 overflow-hidden">
						<Card className="flex flex-1 min-h-0">
							{/*
						<CardHeader className="h-1">
							
							<CardTitle className="flex items-center justify-between">
								<span>{caseData.case_name}</span>
								<div className="flex gap-2">
									<Badge variant="outline">{caseData.case_category}</Badge>
									<Badge variant="secondary">
										{caseData.case_difficulty}
									</Badge>
									<Badge variant={isSubmitted ? "default" : "secondary"}>
										{isSubmitted ? "Submitted" : "Active"}
									</Badge>
								</div>
							</CardTitle>
							
						</CardHeader>
						*/}
							<CardContent className="flex-1 min-h-0 py-3 px-2">
								<Tabs
									value={activeTab}
									onValueChange={setActiveTab}
									className="w-full h-full flex flex-col"
								>
									<TabsList className="h-auto grid w-full grid-cols-3">
										<TabsTrigger value="documents" className="font-bold">
											<Files className="stroke-2" />
											Documentation
										</TabsTrigger>
										<TabsTrigger value="investigations" className="font-bold">
											<Microscope className="stroke-2" />
											Investigations
											{investigations.length > 0 && (
												<Badge variant="secondary" className="ml-2">
													{investigations.length}
												</Badge>
											)}
										</TabsTrigger>
										<TabsTrigger value="medications" className="font-bold">
											<Pill className="stroke-2" />
											Medications
											{medications.length > 0 && (
												<Badge variant="secondary" className="ml-2">
													{medications.length}
												</Badge>
											)}
										</TabsTrigger>
									</TabsList>

									{/*REDUNDANT???*/}
									{/*<TabsContent value="chat" className="h-auto overflow-auto">
										<PatientChat
											messages={chatMessages}
											onSendMessage={handleSendMessage}
											isLoading={isLoadingResponse}
										/>
									</TabsContent>*/}

									<TabsContent
										value="documents"
										// ensure the tab content fills the available height and establishes a flex column
										className="flex-1 flex-col min-h-0"
									>
										<DocumentPanel
											documents={documents}
											selectedDocument={selectedDocument}
											onAddDocument={handleAddDocumentation}
											onCancelDocument={handleCancelDocumentation}
											onSaveDocument={handleSaveDocumentation}
											onSelectDocument={handleSelectDocument}
											onDocumentTypeSelect={handleDocumentTypeSelect}
											onDocumentationInputChange={
												handleDocumentationInputChange
											}
										/>
									</TabsContent>

									<TabsContent
										value="investigations"
										className="flex-1 min-h-0"
									>
										<InvestigationPanel
											investigations={investigations}
											onOrderInvestigation={handleOrderInvestigation}
										/>
									</TabsContent>

									<TabsContent
										value="medications"
										className="h-auto overflow-auto"
									>
										<MedicationPanel
											medications={medications}
											onAddMedication={handleAddMedication}
											onDiscontinueMedication={handleRemoveMedication}
										/>
									</TabsContent>
								</Tabs>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>

			{/* Bleep Modal */}
			<BleepModal
				isOpen={isBleepModalOpen}
				onClose={async () => {
					setIsBleepModalOpen(false);
					if (!isTimerActive && sessionId) {
						try {
							// Update session: set is_new=false and start_time=now
							const now = new Date();
							const { error } = await supabase
								.from("sessions")
								.update({
									is_new: false,
									start_time: now.toISOString(),
								})
								.eq("id", sessionId);

							if (error) {
								console.error("Failed to update session start time:", error);
							}

							// Set local startTime to match
							setStartTime(now);
							setIsTimerActive(true);
						} catch (error) {
							console.error("Failed to update session start time:", error);
							// Fallback: just set local startTime
							setStartTime(new Date());
							setIsTimerActive(true);
						}
					}
				}}
				wardNurseMessage={caseData.bleep_message}
			/>

			{/* Status Modal for Submit/Abandon/Timeout */}
			<SimulationStatusModal
				isOpen={isStatusModalOpen}
				onClose={() => setIsStatusModalOpen(false)}
				isPublic={caseData.visibility == CaseVisibility.PUBLIC}
				status={statusModalType}
				elapsedTime={formatTime(elapsedTime)}
				investigationsCount={investigations.length}
				medicationsCount={medications.length}
				maxDuration={maxDuration}
				onConfirmSubmit={confirmSubmitCase}
				onCancelSubmit={cancelSubmitCase}
				onConfirmAbandon={confirmAbandonCase}
				onCancelAbandon={cancelAbandonCase}
			/>
		</div>
	);
}
