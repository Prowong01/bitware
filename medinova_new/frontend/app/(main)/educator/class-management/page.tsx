"use client";

import { useState, useEffect } from "react";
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
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, PlusCircle, Users } from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
	DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import CreateClassModal from "@/components/educator/create-class-modal";
import EnrollStudentModal from "@/components/educator/enroll-student-modal";
import AssignCaseModal from "@/components/educator/assign-case-modal";
import EditClassModal from "@/components/educator/edit-class-modal";
import ViewRosterModal from "@/components/educator/view-roster-modal";
import {
	ClassListingRequestModel,
	ClassModel,
	ClassModelWithCounts,
	CreateClassModel,
	UpdateClassModel,
} from "@/lib/models/class-model";
import { ClassOperation } from "@/lib/operations/class-operation";
import { ClassStatus, SortOrder } from "@/lib/models/enum";
import { useUser } from "@/contexts/user-context";
import EducatorProtectedRoute from "@/components/auth/educator-protected-route";

export default function ClassManagement() {
	const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
	const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
	const [isAssignCaseModalOpen, setIsAssignCaseModalOpen] = useState(false);
	const [isEditModalOpen, setIsEditModalOpen] = useState(false);
	const [isViewRosterModalOpen, setIsViewRosterModalOpen] = useState(false);
	const [selectedClassForEnrollment, setSelectedClassForEnrollment] =
		useState<ClassModel | null>(null);
	const [selectedClassForAssignment, setSelectedClassForAssignment] =
		useState<ClassModel | null>(null);
	const [selectedClassForEdit, setSelectedClassForEdit] =
		useState<ClassModel | null>(null);
	const [selectedClassForRoster, setSelectedClassForRoster] =
		useState<ClassModel | null>(null);
	const [classes, setClasses] = useState<ClassModelWithCounts[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const { loading: userLoading, error: userError, profile } = useUser();

	const classOperation = new ClassOperation();

	// Fetch classes from Supabase when user is available
	useEffect(() => {
		if (!userLoading && profile) {
			fetchClasses();
		}
	}, [userLoading, profile]);

	const fetchClasses = async () => {
		try {
			setLoading(true);

			const model: ClassListingRequestModel = {
				sortBy: "created_at",
				sortOrder: SortOrder.DESC,
				class_status: null,
				institution_id: null,
				educator_id: [profile.id],
				search: null,
				skip: null,
				take: null,
			};

			const result = await classOperation.getClassesWithEnrollments(model);

			// Transform the data to count enrollments and case assignments
			const classesWithCount: ClassModelWithCounts[] = result.data.map(
				(cls) => ({
					...cls,
					student_count: cls.class_enrollments?.length || 0,
					cases_assigned_count: cls.case_assignments?.length || 0,
				})
			);

			setClasses(classesWithCount);
			setError(null);
		} catch (err) {
			console.error("Error fetching classes:", err);
			setError(err instanceof Error ? err.message : "Failed to fetch classes");
		} finally {
			setLoading(false);
		}
	};

	const handleOpenEnrollModal = (ClassModel: ClassModel) => {
		setSelectedClassForEnrollment(ClassModel);
		setIsEnrollModalOpen(true);
	};

	const handleOpenAssignCaseModal = (ClassModel: ClassModel) => {
		setSelectedClassForAssignment(ClassModel);
		setIsAssignCaseModalOpen(true);
	};

	const handleOpenEditModal = (ClassModel: ClassModel) => {
		setSelectedClassForEdit(ClassModel);
		setIsEditModalOpen(true);
	};

	const handleOpenViewRosterModal = (ClassModel: ClassModel) => {
		setSelectedClassForRoster(ClassModel);
		setIsViewRosterModalOpen(true);
	};

	const handleClassCreated = async (newClass: {
		name: string;
		description: string;
	}) => {
		try {
			const model: CreateClassModel = {
				name: newClass.name,
				description: newClass.description,
				educator_id: profile.id,
				institution_id: profile.profile_institutions?.[0]?.institution_id,
				class_status: ClassStatus.ACTIVE,
			};

			const result = await classOperation.createClass(model);

			// Add the new class to the state with student count and cases assigned count of 0
			const newClassModel: ClassModelWithCounts = {
				...result,
				student_count: 0,
				cases_assigned_count: 0,
			};

			setClasses((prevClasses) => [newClassModel, ...prevClasses]);
		} catch (err) {
			console.error("Error creating class:", err);

			// More detailed error handling
			let errorMessage = "Unknown error occurred";
			if (err instanceof Error) {
				errorMessage = err.message;
			} else if (typeof err === "string") {
				errorMessage = err;
			} else if (err && typeof err === "object") {
				errorMessage = JSON.stringify(err, null, 2);
			}

			alert("Failed to create class: " + errorMessage);
		}
	};

	const handleClassUpdated = async (
		updatedClass: Omit<ClassModel, "cases_assigned_count"> & {
			cases_assigned_count?: number;
		}
	) => {
		try {
			const model: UpdateClassModel = {
				name: updatedClass.name,
				description: updatedClass.description,
				class_status: updatedClass.class_status,
			};

			const result = await classOperation.updateClass(updatedClass.id, model);

			setClasses((prevClasses) =>
				prevClasses.map((cls) =>
					cls.id === updatedClass.id
						? {
								...cls,
								...result,
								cases_assigned_count: cls.cases_assigned_count,
						  }
						: cls
				)
			);
		} catch (err) {
			console.error("Error updating class:", err);

			let errorMessage = "Unknown error occurred";
			if (err instanceof Error) {
				errorMessage = err.message;
			} else if (typeof err === "string") {
				errorMessage = err;
			} else if (err && typeof err === "object") {
				errorMessage = JSON.stringify(err, null, 2);
			}

			throw new Error("Failed to update class: " + errorMessage);
		}
	};

	const handleEnrollmentComplete = () => {
		// Refresh the classes data to update student counts
		fetchClasses();
	};

	const handleAssignmentComplete = () => {
		// Refresh the classes data to update case assignment counts
		fetchClasses();
	};

	const getStatusBadge = (status: ClassStatus) => {
		switch (status) {
			case ClassStatus.ACTIVE:
				return (
					<Badge className="bg-green-100 text-green-800 hover:bg-green-200">
						Active
					</Badge>
				);
			case ClassStatus.INACTIVE:
				return (
					<Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">
						Inactive
					</Badge>
				);
			default:
				return (
					<Badge className="bg-gray-100 text-gray-800 hover:bg-gray-200">
						{status}
					</Badge>
				);
		}
	};

	if (loading || userLoading) {
		return (
			<div className="space-y-6 p-6">
				<header className="flex items-center justify-between">
					<div>
						<Skeleton className="h-8 w-48" />
						<Skeleton className="mt-2 h-4 w-96" />
					</div>
					<Skeleton className="h-10 w-32" />
				</header>
				<Card>
					<CardHeader>
						<Skeleton className="h-6 w-32" />
						<Skeleton className="h-4 w-64" />
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{[...Array(5)].map((_, i) => (
								<div
									key={i}
									className="flex justify-between items-center p-4 border rounded"
								>
									<Skeleton className="h-4 w-48" />
									<Skeleton className="h-4 w-16" />
									<Skeleton className="h-8 w-8" />
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (error || userError) {
		const displayError = error || userError || "An unknown error occurred";
		return (
			<EducatorProtectedRoute>
				<div className="space-y-6 p-6">
					<header className="flex items-center justify-between">
						<div>
							<h1 className="text-2xl font-bold">Class management</h1>
							<p className="text-muted-foreground">
								Create, view, and manage your classes and student enrollments.
							</p>
						</div>
						<Button
							onClick={() => setIsCreateModalOpen(true)}
							disabled={!profile}
						>
							<PlusCircle className="mr-2 h-4 w-4" />
							Create Class
						</Button>
					</header>
					<Card>
						<CardHeader>
							<CardTitle>Error Loading Classes</CardTitle>
						</CardHeader>
						<CardContent>
							<p className="text-destructive mb-4">{displayError}</p>
							<Button onClick={fetchClasses} disabled={!profile}>
								Try Again
							</Button>
						</CardContent>
					</Card>
					<CreateClassModal
						isOpen={isCreateModalOpen}
						onClose={() => setIsCreateModalOpen(false)}
						onClassCreated={handleClassCreated}
					/>
				</div>
			</EducatorProtectedRoute>
		);
	}

	return (
		<EducatorProtectedRoute>
			<div className="space-y-6 p-6">
				<header className="flex items-center justify-between">
					<div>
						<h1 className="text-2xl font-bold">Class management</h1>
						<p className="text-muted-foreground">
							Create, view, and manage your classes and student enrollments.
						</p>
					</div>
					<Button onClick={() => setIsCreateModalOpen(true)}>
						<PlusCircle className="mr-2 h-4 w-4" />
						Create Class
					</Button>
				</header>
				<Card className="bg-brand-slate-blue/5">
					<CardHeader>
						<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold">
							<Users className="h-6 w-6" />
							Your classes
						</CardTitle>
						<CardDescription>
							A list of all your active and inactive classes.
						</CardDescription>
					</CardHeader>
					<CardContent>
						{classes.length === 0 ? (
							<div className="text-center py-8">
								<p className="text-muted-foreground mb-4">
									You haven&apos;t created any classes yet.
								</p>
								<Button onClick={() => setIsCreateModalOpen(true)}>
									<PlusCircle className="mr-2 h-4 w-4" />
									Create Your First Class
								</Button>
							</div>
						) : (
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Class name</TableHead>
										<TableHead className="text-center">Created date</TableHead>
										<TableHead className="text-center">Status</TableHead>
										<TableHead className="text-center">Students</TableHead>
										<TableHead className="text-center">
											Cases assigned
										</TableHead>
										<TableHead className="text-right">Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{classes.map((cls) => (
										<TableRow key={cls.id}>
											<TableCell className="font-medium">{cls.name}</TableCell>
											<TableCell className="text-center">
												{cls.created_at
													? new Date(cls.created_at).toLocaleDateString(
															"en-GB",
															{
																day: "2-digit",
																month: "2-digit",
																year: "numeric",
															}
													  )
													: "-"}
											</TableCell>
											<TableCell className="text-center">
												{getStatusBadge(cls.class_status)}
											</TableCell>
											<TableCell className="text-center">
												{cls.student_count}
											</TableCell>
											<TableCell className="text-center">
												{cls.cases_assigned_count || 0}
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
															onClick={() => handleOpenViewRosterModal(cls)}
														>
															View Roster
														</DropdownMenuItem>
														<DropdownMenuItem
															onClick={() => handleOpenEnrollModal(cls)}
														>
															Enroll Students
														</DropdownMenuItem>
														<DropdownMenuItem
															onClick={() => handleOpenAssignCaseModal(cls)}
														>
															Assign Case
														</DropdownMenuItem>
														<DropdownMenuSeparator />
														<DropdownMenuItem
															onClick={() => handleOpenEditModal(cls)}
														>
															Edit Class
														</DropdownMenuItem>
														<DropdownMenuItem className="text-red-500">
															Archive Class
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
				<CreateClassModal
					isOpen={isCreateModalOpen}
					onClose={() => setIsCreateModalOpen(false)}
					onClassCreated={handleClassCreated}
				/>
				{selectedClassForEnrollment && (
					<EnrollStudentModal
						isOpen={isEnrollModalOpen}
						onClose={() => {
							setIsEnrollModalOpen(false);
							setSelectedClassForEnrollment(null);
						}}
						classId={selectedClassForEnrollment.id}
						className={selectedClassForEnrollment.name}
						onEnrollmentComplete={handleEnrollmentComplete}
					/>
				)}
				{selectedClassForAssignment && (
					<AssignCaseModal
						isOpen={isAssignCaseModalOpen}
						onClose={() => {
							setIsAssignCaseModalOpen(false);
							setSelectedClassForAssignment(null);
						}}
						classId={selectedClassForAssignment.id}
						className={selectedClassForAssignment.name}
						onAssignmentSuccess={handleAssignmentComplete}
					/>
				)}
				{selectedClassForEdit && (
					<EditClassModal
						isOpen={isEditModalOpen}
						onClose={() => {
							setIsEditModalOpen(false);
							setSelectedClassForEdit(null);
						}}
						classData={selectedClassForEdit}
						onClassUpdated={handleClassUpdated}
					/>
				)}
				{selectedClassForRoster && (
					<ViewRosterModal
						isOpen={isViewRosterModalOpen}
						onClose={() => {
							setIsViewRosterModalOpen(false);
							setSelectedClassForRoster(null);
						}}
						classId={selectedClassForRoster.id}
						className={selectedClassForRoster.name}
					/>
				)}
			</div>
		</EducatorProtectedRoute>
	);
}
