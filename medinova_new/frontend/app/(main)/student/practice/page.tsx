"use client";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Play, Clock, Star, Search, AlertCircle, CircleUserRound, Trophy, BadgeQuestionMark } from "lucide-react";
import {
	CaseCategory,
	CaseDifficulty,
	SessionCompletionStatus,
	SortOrder,
} from "@/lib/models/enum";
import StudentProtectedRoute from "@/components/auth/student-protected-route";
import { useEffect, useState } from "react";
import {
	PublicCaseListingRequestModel,
	PublicCaseModel,
} from "@/lib/models/case-model";
import { CaseOperation } from "@/lib/operations/case-operation";
import { useUser } from "@/contexts/user-context";
import { StartPublicCaseConfirmation } from "@/components/student/start-public-case-confirmation";
import { CreateSessionModel } from "@/lib/models/session-model";
import { SessionOperation } from "@/lib/operations/session-operation";
import { useRouter } from "next/navigation";
import { formatCategory, getCategoryColor, getDifficultyDotColor, getDifficultyLevel } from "@/lib/utils/ui-helper";

export default function PracticeCases() {
	const [publicCases, setPublicCases] = useState<PublicCaseModel[]>([]);
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedCategory, setSelectedCategory] = useState<CaseCategory | null>(
		null
	);
	const [selectedDifficulty, setSelectedDifficulty] =
		useState<CaseDifficulty | null>(null);
	const [selectedSortBy, setSelectedSortBy] = useState<
		"newest" | "shortest_time" | null
	>("newest");
	const [selectedCase, setSelectedCase] = useState<PublicCaseModel | null>(
		null
	);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const { profile } = useUser();
	const router = useRouter();

	const getDifficultyColor = (difficulty: string) => {
		switch (difficulty) {
			case "Beginner":
				return "bg-brand-green/80 text-brand-dark-blue hover:bg-brand-green/60";
			case "Intermediate":
				return "bg-brand-yellow/20 text-brand-dark-blue hover:bg-brand-yellow/10 font-light text-xs";
			case "Advanced":
				return "bg-brand-red/80 text-red-800 hover:bg-brand-red/60";
			default:
				return "bg-gray-100 text-gray-800 hover:bg-gray-200";
		}
	};

	useEffect(() => {
		const fetchPublicCases = async () => {
			if (!profile) return;

			const caseOperation = new CaseOperation();

			const model: PublicCaseListingRequestModel = {
				sortBy: selectedSortBy || "newest",
				student_id: profile?.id || "", // This would be populated with the actual student ID in a real app
				difficulty: selectedDifficulty ? [selectedDifficulty] : null,
				category: selectedCategory ? [selectedCategory] : null,
				search: searchTerm || null,
				skip: null,
				take: null,
				sortOrder: SortOrder.DESC,
			};

			const response = await caseOperation.getPublicCases(model);
			setPublicCases(response.data);
		};

		fetchPublicCases();
	}, [
		profile,
		searchTerm,
		selectedCategory,
		selectedDifficulty,
		selectedSortBy,
	]);

	const handleStartCase = (case_: PublicCaseModel) => {
		setSelectedCase(case_);
		setShowConfirmation(true);
	};

	const handleConfirmStart = async () => {
		if (!selectedCase || !profile) return;

		const sessionOperation = new SessionOperation();

		try {
			// Create a new session for this case
			const model: CreateSessionModel = {
				case_id: selectedCase.id,
				student_id: profile.id,
				max_duration: selectedCase.recommended_max_duration,
				completion_status: SessionCompletionStatus.IN_PROGRESS,
				is_new: true,
			};
			const sessionId = await sessionOperation.createSession(model);

			// Close the confirmation dialog
			setShowConfirmation(false);
			setSelectedCase(null);

			// Navigate to the case simulation page
			router.push(`/simulation/${selectedCase.id}?session=${sessionId}`);
		} catch (error) {
			console.error("Error starting case:", error);
			setError("Failed to start case. Please try again.");
			setShowConfirmation(false);
			setSelectedCase(null);
		}
	};

	const handleCancelStart = () => {
		setShowConfirmation(false);
		setSelectedCase(null);
	}; // eslint-disable-line react-hooks/exhaustive-deps

	// score color helper
	const getScoreColor = (score: number) => {
		if (score >= 90) return "text-brand-green";
		if (score >= 75) return "text-brand-blue";
		if (score >= 50) return "text-brand-yellow";
		return "text-brand-red";
	};

	// background + border helper for score badge
	const getScoreBg = (score: number) => {
		if (score >= 90) return "border-brand-green/80 bg-brand-green/10";
		if (score >= 75) return "border-brand-blue/80 bg-brand-blue/10";
		if (score >= 50) return "border-brand-yellow/80 bg-brand-yellow/10";
		return "border-brand-red/80 bg-brand-red/10";
	};

	return (
		<StudentProtectedRoute>
			<div className="p-6 space-y-6">
				<div>
					<h1 className="text-3xl font-bold">Practice cases</h1>
					<p className="text-muted-foreground">
						Level up your skills with our extensive library of practice cases.
					</p>
				</div>

				{/* Quick Actions */}
				{/* <div className="flex gap-4">
					<Button>
						<Plus className="h-4 w-4 mr-2" />
						Generate AI Case
					</Button>
					<Button variant="outline">
						<Shuffle className="h-4 w-4 mr-2" />
						Random Case
					</Button>
				</div> */}

				{/* Filters */}
				<div className="flex gap-4 items-center">
					{/*<div className="relative flex-1 max-w-sm">
						<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
						<Input
							placeholder="Search practice cases..."
							className="pl-10"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
						/>
					</div>*/}
					<Select
						onValueChange={(value) =>
							setSelectedCategory(value as CaseCategory)
						}
					>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Specialty" />
						</SelectTrigger>
						<SelectContent className="max-h-[300px] overflow-y-auto">
							<SelectItem value={null}>All Specialties</SelectItem>
							<SelectItem value={CaseCategory.ACUTE_AND_EMERGENCY}>
								Acute and emergency
							</SelectItem>
							<SelectItem value={CaseCategory.CANCER}>Cancer</SelectItem>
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
							<SelectItem value={CaseCategory.GASTROINTESTINAL_INCLUDING_LIVER}>
								Gastrointestinal including liver
							</SelectItem>
							<SelectItem
								value={CaseCategory.GENERAL_PRACTICE_AND_PRIMARY_HEALTHCARE}
							>
								General practice and primary healthcare
							</SelectItem>
							<SelectItem value={CaseCategory.INFECTION}>Infection</SelectItem>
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
							<SelectItem value={CaseCategory.OBSTETRICS_AND_GYNAECOLOGY}>
								Obstetrics and gynaecology
							</SelectItem>
							<SelectItem value={CaseCategory.OPHTHALMOLOGY}>
								Ophthalmology
							</SelectItem>
							<SelectItem value={CaseCategory.PALLIATIVE_AND_END_OF_LIFE_CARE}>
								Palliative and end of life care
							</SelectItem>
							<SelectItem
								value={CaseCategory.PERIOPERATIVE_MEDICINE_AND_ANAESTHESIA}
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
							<SelectItem value={CaseCategory.ORAL_AND_MAXILLOFACIAL_SURGERY}>
								Oral and maxillofacial surgery
							</SelectItem>
							<SelectItem value={CaseCategory.TRANSPLANTATION_SURGERY}>
								Transplantation surgery
							</SelectItem>
						</SelectContent>
					</Select>
					<Select
						onValueChange={(value) =>
							setSelectedDifficulty(value as CaseDifficulty)
						}
					>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Difficulty" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value={null}>All Levels</SelectItem>
							<SelectItem value={CaseDifficulty.BEGINNER}>Beginner</SelectItem>
							<SelectItem value={CaseDifficulty.INTERMEDIATE}>
								Intermediate
							</SelectItem>
							<SelectItem value={CaseDifficulty.ADVANCED}>Advanced</SelectItem>
						</SelectContent>
					</Select>
					{/*<Select onValueChange={(value) => setSelectedSortBy(value as any)}>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Sort by" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="newest">Newest</SelectItem>
							<SelectItem value="shortest_time">Shortest Time</SelectItem>
							<SelectItem value="most_popular">Most Popular</SelectItem>
							<SelectItem value="rating">Highest Rated</SelectItem>
						</SelectContent>
					</Select>*/}
				</div>

				{error && (
					<div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
						<AlertCircle className="h-4 w-4 text-red-600" />
						<span className="text-red-800">{error}</span>
					</div>
				)}

				{/* Cases Grid */}
				<div className="grid gap-6 md:grid-cols-3">
					{publicCases.map((c) => (
						<Card
							key={c.id}
							className="hover:shadow-lg transition-shadow flex flex-col justify-between bg-brand-slate-blue/5"
						>
							<CardHeader>
								<div className="flex justify-between items-start">
									<CardTitle className="flex flex-row text-2xl items-center">
										<CircleUserRound className="w-10 h-10 mr-2 stroke-1" />
										<span className="font-bold flex-col">
											{c.patient_name || "Unnamed Patient"}
										</span>
										<span className="font-light">
											, {c.patient_age || "N/A"}
										</span>
									</CardTitle>
								</div>
								<div className="flex flex-row gap-2">
									{c.case_category && (
										<CardDescription>
											<div
												className={`${getCategoryColor(
													c.case_category
												)} rounded-xl border w-fit px-2 text-sm`}
											>
												{formatCategory(c.case_category)}
											</div>
										</CardDescription>
									)}
								</div>
								<div
									className="text-muted-foreground flex items-center gap-1 text-xs border rounded-lg py-1 px-2 w-fit"
									aria-label={`Difficulty: ${c.case_difficulty || "Unknown"}`}
								>
									Difficulty:&nbsp;
									{Array.from({ length: 3 }).map((_, i) => {
										const level = getDifficultyLevel(c.case_difficulty || "Unknown");
										const filled = i < level;
										const colorClass = filled ? getDifficultyDotColor(c.case_difficulty) : "border border-gray-300 bg-transparent";
										return (
											<span
												key={i}
												className={`${colorClass} w-2 h-2 rounded-full`}
											/>
										);
									})}
								</div>
							</CardHeader>
							<CardContent className="space-y-2">
								{c.latest_score !== null ? (
									<div
										className={`text-xs flex flex-row gap-2 border w-fit px-2 py-1 rounded-md items-center text-brand-slate-blue ${getScoreBg(
											c.latest_score
										)}`}
									>
										<Trophy className="w-3 h-3" />
										Latest score:&nbsp;
										<span className={`font-bold ${getScoreColor(c.latest_score)}`}>
											{c.latest_score}%
										</span>
									</div>
								) : (
									<div
										className={`${getScoreColor(c.latest_score)} font-bold text-xs flex flex-row gap-2 border w-fit px-2 py-1 rounded-md items-center ${getScoreBg(
											c.latest_score
										)}`}
									>
										Not completed
									</div>
								)}
								<div className="flex items-center gap-4 text-xs text-muted-foreground">
									<div className="flex items-center gap-1">
										<Clock className="size-4" />
										<span>
											{c.recommended_max_duration
												? `${c.recommended_max_duration} min`
												: "N/A"}
										</span>
									</div>
									<div className="flex items-center gap-1">
										<Star className="size-4" />
										<span>
											{c.student_attempts !== null ? c.student_attempts : "0"}{" "}
											attempt{c.student_attempts > 1 ? "s" : ""}
										</span>
									</div>
								</div>

								<Button className="w-full" onClick={() => handleStartCase(c)}>
									<Play className="h-4 w-4 mr-2" />
									Start Case
								</Button>
							</CardContent>
						</Card>
					))}
				</div>

				{/* AI Case Generation */}
				{/* <Card className="border-dashed border-2">
					<CardHeader className="text-center">
						<CardTitle>Generate Custom Practice Case</CardTitle>
						<CardDescription>
							Use AI to create a personalized case based on your learning needs
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid gap-4 md:grid-cols-2">
							<Select>
								<SelectTrigger>
									<SelectValue placeholder="Select specialty" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value={CaseCategory.CARDIOLOGY}>
										Cardiology
									</SelectItem>
									<SelectItem value={CaseCategory.PULMONOLOGY}>
										Pulmonology
									</SelectItem>
									<SelectItem value={CaseCategory.NEUROLOGY}>
										Neurology
									</SelectItem>
									<SelectItem value={CaseCategory.PEDIATRICS}>
										Pediatrics
									</SelectItem>
									<SelectItem value={CaseCategory.GASTROENTEROLOGY}>
										Gastroenterology
									</SelectItem>
									<SelectItem value={CaseCategory.ENDOCRINOLOGY}>
										Endocrinology
									</SelectItem>
									<SelectItem value={CaseCategory.ONCOLOGY}>
										Oncology
									</SelectItem>
									<SelectItem value={CaseCategory.OTHER}>Other</SelectItem>
								</SelectContent>
							</Select>
							<Select>
								<SelectTrigger>
									<SelectValue placeholder="Select difficulty" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="beginner">Beginner</SelectItem>
									<SelectItem value="intermediate">Intermediate</SelectItem>
									<SelectItem value="advanced">Advanced</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<Input placeholder="Describe specific topics or symptoms to focus on (optional)" />
						<Button className="w-full">
							<Plus className="h-4 w-4 mr-2" />
							Generate AI Practice Case
						</Button>
					</CardContent>
				</Card> */}
			</div>

			{/* Start Case Confirmation Dialog */}
			{selectedCase && (
				<StartPublicCaseConfirmation
					isOpen={showConfirmation}
					onClose={handleCancelStart}
					onConfirm={handleConfirmStart}
					case_data={selectedCase}
				/>
			)}
		</StudentProtectedRoute>
	);
}
