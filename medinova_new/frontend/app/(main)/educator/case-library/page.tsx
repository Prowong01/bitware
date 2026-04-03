"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Files, MoreHorizontal } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ViewCaseModal } from "@/components/educator/view-case-modal";
import { EditCaseModal } from "@/components/educator/edit-case-modal";
import { DuplicateCaseModal } from "@/components/educator/duplicate-case-modal";
import { DeleteCaseConfirmation } from "@/components/educator/delete-case-confirmation";
import { CaseListingRequestModel, CaseModel } from "@/lib/models/case-model";
import { CaseOperation } from "@/lib/operations/case-operation";
import { CaseDifficulty, CaseVisibility, SortOrder } from "@/lib/models/enum";
import { useUser } from "@/contexts/user-context";
import EducatorProtectedRoute from "@/components/auth/educator-protected-route";
import { formatCategory, getCategoryColor, getDifficultyDotColor, getDifficultyLevel } from "@/lib/utils/ui-helper";

const caseOperation = new CaseOperation();

export default function CaseLibrary() {
	const { loading: profileLoading, profile } = useUser();
	// helper to format created_at (ISO) into readable date + time
	const formatDateTime = (iso?: string | null) => {
		if (!iso) return "Unknown";
		const d = new Date(iso);
		if (isNaN(d.getTime())) return iso;
		return new Intl.DateTimeFormat(undefined, {
			dateStyle: "medium",
			timeStyle: "short",
		}).format(d);
	};

	const [cases, setCases] = useState<CaseModel[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Modal state management
	const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
	const [selectedCaseName, setSelectedCaseName] = useState<string | null>(null);
	const [viewModalOpen, setViewModalOpen] = useState(false);
	const [editModalOpen, setEditModalOpen] = useState(false);
	const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
	const [deleteModalOpen, setDeleteModalOpen] = useState(false);

	useEffect(() => {
		fetchCases();
	}, [profile?.id, profileLoading]); // eslint-disable-line react-hooks/exhaustive-deps

	const fetchCases = async () => {
		try {
			const model: CaseListingRequestModel = {
				search: null,
				category: null,
				difficulty: null,
				visibility: [CaseVisibility.INSTITUTION, CaseVisibility.PUBLIC],
				creator_id: profile?.id,
				institution_id: null,
				sortBy: "created_at",
				sortOrder: SortOrder.DESC,
				status: null,
				skip: null,
				take: null,
			};

			const result = await caseOperation.getCases(model);

			setCases(result.data);
			setError(null);
		} catch (err) {
			console.error("Unexpected error:", err);
			setError("An unexpected error occurred");
		} finally {
			setLoading(false);
		}
	};

	// Modal handlers
	const handleViewCase = (caseId: string, caseName: string) => {
		setSelectedCaseId(caseId);
		setSelectedCaseName(caseName);
		setViewModalOpen(true);
	};

	const handleEditCase = (caseId: string, caseName: string) => {
		setSelectedCaseId(caseId);
		setSelectedCaseName(caseName);
		setEditModalOpen(true);
	};

	const handleDuplicateCase = (caseId: string, caseName: string) => {
		setSelectedCaseId(caseId);
		setSelectedCaseName(caseName);
		setDuplicateModalOpen(true);
	};

	const handleDeleteCase = (caseId: string, caseName: string) => {
		setSelectedCaseId(caseId);
		setSelectedCaseName(caseName);
		setDeleteModalOpen(true);
	};

	const handleModalClose = () => {
		setSelectedCaseId(null);
		setSelectedCaseName(null);
		setViewModalOpen(false);
		setEditModalOpen(false);
		setDuplicateModalOpen(false);
		setDeleteModalOpen(false);
	};

	const handleCaseUpdated = () => {
		fetchCases(); // Refresh the case list
	};

	const goToCreateCase = () => {
		return () => {
			window.location.href = "/educator/create-case";
		};
	};

	if (loading) {
		return (
			<EducatorProtectedRoute>
				<div className="space-y-6 p-6">
					<header className="flex items-center justify-between">
						<div>
							<h1 className="text-2xl font-bold">Case library</h1>
							<p className="text-muted-foreground">
								View and manage your created simulation cases.
							</p>
						</div>
					</header>
					<Card>
						<CardHeader>
							<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold"><Files className="h-6 w-6" />All cases</CardTitle>
							<CardDescription className="text-xs">
								A list of all available cases in your educational institution.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								{[...Array(5)].map((_, i) => (
									<div key={i} className="flex items-center space-x-4">
										<Skeleton className="h-4 w-[250px]" />
										<Skeleton className="h-4 w-[100px]" />
										<Skeleton className="h-4 w-[50px]" />
										<Skeleton className="h-4 w-[100px]" />
										<Skeleton className="h-4 w-[50px]" />
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				</div>
			</EducatorProtectedRoute>
		);
	}

	if (error) {
		return (
			<EducatorProtectedRoute>
				<div className="space-y-6 p-6">
					<header className="flex items-center justify-between">
						<div>
							<h1 className="text-2xl font-bold">Case library</h1>
							<p className="text-muted-foreground">
								View and manage your created simulation cases.
							</p>
						</div>
					</header>
					<Card>
						<CardHeader>
							<CardTitle>Error Loading Cases</CardTitle>
							<CardDescription>
								There was an error loading the cases. Please try again.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<p className="text-red-500 mb-4">{error}</p>
							<Button onClick={fetchCases} variant="outline">
								Try Again
							</Button>
						</CardContent>
					</Card>
				</div>
			</EducatorProtectedRoute>
		);
	}

	return (
		<EducatorProtectedRoute>
			<div className="space-y-6 p-6">
				<header className="flex items-center justify-between">
					<div>
						<h1 className="text-2xl font-bold">Case library</h1>
						<p className="text-muted-foreground">
							View and manage your created simulation cases.
						</p>
					</div>
				</header>
				<Card className="bg-brand-slate-blue/5">
					<CardHeader>
						<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold"><Files className="h-6 w-6" />All cases</CardTitle>
						<CardDescription className="text-xs">
							{cases.length === 0
								? "No cases found. Create your first case to get started."
								: `${cases.length} case${cases.length !== 1 ? "s" : ""
								} available cases in your educational institution.`}
						</CardDescription>
					</CardHeader>
					<CardContent>
						{cases.length === 0 ? (
							<div className="text-center py-8">
								<p className="text-muted-foreground mb-4">
									No cases have been created yet.
								</p>
								<Button onClick={goToCreateCase()}>
									Create Your First Case
								</Button>
							</div>
						) : (
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Case Name</TableHead>
										<TableHead>Date created</TableHead>
										<TableHead>Category</TableHead>
										<TableHead>Difficulty</TableHead>
										<TableHead className="text-center">Assignments</TableHead>
										<TableHead>Author</TableHead>
										<TableHead className="text-right">Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{cases.map((caseItem) => (
										<TableRow key={caseItem.id}>
											<TableCell className="font-medium">
												{caseItem.case_name}
											</TableCell>
											<TableCell className="font-light text-xs">
												{formatDateTime(caseItem.created_at)}
											</TableCell>
											<TableCell>
												{caseItem.case_category ? (
													<div
														className={`${getCategoryColor(
															caseItem.case_category
														)} rounded-xl border w-fit px-2 text-sm`}
													>
														{formatCategory(caseItem.case_category)}
													</div>
												) : (
													<span className="text-muted-foreground">
														No category
													</span>
												)}
											</TableCell>
											<TableCell>
												<div
													className="text-muted-foreground flex items-center gap-1 text-xs border rounded-lg py-1 px-2 w-fit"
													aria-label={`Difficulty: ${caseItem.case_difficulty || "Unknown"}`}
												>
													{Array.from({ length: 3 }).map((_, i) => {
														const level = getDifficultyLevel(caseItem.case_difficulty || "Unknown");
														const filled = i < level;
														const colorClass = filled ? getDifficultyDotColor(caseItem.case_difficulty) : "border border-gray-300 bg-transparent";
														return (
															<span
																key={i}
																className={`${colorClass} w-2 h-2 rounded-full`}
															/>
														);
													})}
												</div>
											</TableCell>
											<TableCell className="text-center">
												{caseItem.assignments || 0}
											</TableCell>
											<TableCell>
												{caseItem.creator?.user_details?.full_name ||
													caseItem.creator?.user_details?.email ||
													"Unknown"}
											</TableCell>
											<TableCell className="text-right">
												<DropdownMenu>
													<DropdownMenuTrigger asChild>
														<Button variant="ghost" size="icon">
															<MoreHorizontal className="h-4 w-4" />
															<span className="sr-only">Actions</span>
														</Button>
													</DropdownMenuTrigger>
													<DropdownMenuContent align="end">
														<DropdownMenuLabel>Actions</DropdownMenuLabel>
														<DropdownMenuItem
															onClick={() =>
																handleViewCase(caseItem.id, caseItem.case_name)
															}
														>
															View Case
														</DropdownMenuItem>
														<DropdownMenuItem
															onClick={() =>
																handleEditCase(caseItem.id, caseItem.case_name)
															}
														>
															Edit
														</DropdownMenuItem>
														<DropdownMenuItem
															onClick={() =>
																handleDuplicateCase(
																	caseItem.id,
																	caseItem.case_name
																)
															}
														>
															Duplicate
														</DropdownMenuItem>
														<DropdownMenuItem
															className="text-red-500"
															onClick={() =>
																handleDeleteCase(
																	caseItem.id,
																	caseItem.case_name
																)
															}
														>
															Delete
														</DropdownMenuItem>
													</DropdownMenuContent>
												</DropdownMenu>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						)}
					</CardContent>
				</Card>

				{/* Modals */}
				<ViewCaseModal
					caseId={selectedCaseId}
					isOpen={viewModalOpen}
					onClose={handleModalClose}
				/>

				<EditCaseModal
					caseId={selectedCaseId}
					isOpen={editModalOpen}
					onClose={handleModalClose}
					onSaveSuccess={handleCaseUpdated}
				/>

				<DuplicateCaseModal
					caseId={selectedCaseId}
					isOpen={duplicateModalOpen}
					onClose={handleModalClose}
					onDuplicateSuccess={handleCaseUpdated}
				/>

				<DeleteCaseConfirmation
					caseId={selectedCaseId}
					caseName={selectedCaseName}
					isOpen={deleteModalOpen}
					onClose={handleModalClose}
					onDeleteSuccess={handleCaseUpdated}
				/>
			</div>
		</EducatorProtectedRoute>
	);
}
