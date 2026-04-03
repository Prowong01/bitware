"use client";

import { useState, useMemo, useEffect } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Student } from "@/lib/models/user-model";
import { UserOperation } from "@/lib/operations/user-operation";
import { CreateClassEnrollmentModel } from "@/lib/models/class-enrollment-model";
import { ClassEnrollmentOperation } from "@/lib/operations/class-enrollment-operation";

interface EnrollStudentModalProps {
	isOpen: boolean;
	onClose: () => void;
	classId: string;
	className: string;
	onEnrollmentComplete?: () => void;
}

export default function EnrollStudentModal({
	isOpen,
	onClose,
	classId,
	className,
	onEnrollmentComplete,
}: EnrollStudentModalProps) {
	const [selectedStudents, setSelectedStudents] = useState<Set<string>>(
		new Set()
	);
	const [searchTerm, setSearchTerm] = useState("");
	const [students, setStudents] = useState<Student[]>([]);
	const [loading, setLoading] = useState(false);
	const [enrolling, setEnrolling] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [enrolledStudentIds, setEnrolledStudentIds] = useState<Set<string>>(
		new Set()
	);

	const userOperation = new UserOperation();
	const classEnrollmentOperation = new ClassEnrollmentOperation();

	// Fetch students when modal opens
	useEffect(() => {
		if (isOpen) {
			fetchInstitutionStudents();
		}
	}, [isOpen, classId]);

	const fetchInstitutionStudents = async () => {
		try {
			setLoading(true);
			setError(null);
			const supabase = createClient();

			// Get current user to find their institution
			const { data: userData, error: userError } =
				await supabase.auth.getUser();
			if (userError || !userData.user) {
				throw new Error("User not authenticated");
			}

			// Get educator's profile to find their institution
			const educator = await userOperation.getProfileByUserId(userData.user.id);

			if (
				!educator.profile_institutions ||
				educator.profile_institutions.length === 0
			) {
				throw new Error("Educator is not associated with any institution");
			}

			// Fetch students from the same institution
			// Since we can't directly access auth.users from client, we'll rely on user_details
			// which should contain email information
			const studentsData = await userOperation.getStudentsByInstitutionId(
				educator.profile_institutions?.[0]?.institution_id || ""
			);

			console.log("Fetched students data:", studentsData);

			// Get already enrolled students for this class
			const enrolledData = await userOperation.getStudentsByClassId(classId);

			const enrolledIds = new Set(enrolledData?.map((e) => e.id) || []);
			setEnrolledStudentIds(enrolledIds);

			// Transform the data to match our Student interface
			const transformedStudents: Student[] =
				studentsData?.map((profile) => {
					const userDetails = profile.user_details;

					return {
						id: profile.id,
						email: userDetails.email || "No email",
						full_name:
							userDetails.full_name ||
							userDetails.email?.split("@")[0] ||
							"Unknown",
						user_details: userDetails,
					};
				}) || [];

			setStudents(transformedStudents);
		} catch (err) {
			console.error("Error fetching students:", err);
			setError(err instanceof Error ? err.message : "Failed to fetch students");
		} finally {
			setLoading(false);
		}
	};

	const handleToggleStudent = (studentId: string) => {
		// Don't allow selecting already enrolled students
		if (enrolledStudentIds.has(studentId)) {
			return;
		}

		setSelectedStudents((prevSelected) => {
			const newSelected = new Set(prevSelected);
			if (newSelected.has(studentId)) {
				newSelected.delete(studentId);
			} else {
				newSelected.add(studentId);
			}
			return newSelected;
		});
	};

	const filteredStudents = useMemo(() => {
		if (!searchTerm) return students;
		return students.filter(
			(student) =>
				student.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				student.email.toLowerCase().includes(searchTerm.toLowerCase())
		);
	}, [students, searchTerm]);

	const handleEnrollStudents = async () => {
		if (selectedStudents.size === 0) return;

		try {
			setEnrolling(true);
			setError(null);

			// Prepare enrollment records
			const enrollmentRecords: CreateClassEnrollmentModel[] = Array.from(
				selectedStudents
			).map((studentId) => ({
				class_id: classId,
				student_id: studentId,
				enrolled_at: new Date().toISOString(),
			}));

			// Insert enrollment records
			await classEnrollmentOperation.createClassEnrollment(enrollmentRecords);

			// Success - close modal and refresh data
			onClose();
			setSelectedStudents(new Set());
			setSearchTerm("");

			if (onEnrollmentComplete) {
				onEnrollmentComplete();
			}
		} catch (err) {
			console.error("Error enrolling students:", err);
			setError(
				err instanceof Error ? err.message : "Failed to enroll students"
			);
		} finally {
			setEnrolling(false);
		}
	};

	const handleClose = () => {
		onClose();
		setSelectedStudents(new Set());
		setSearchTerm("");
		setError(null);
	};

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Enroll Students in {className}</DialogTitle>
					<DialogDescription>
						Select students from your institution to add to this class.
					</DialogDescription>
				</DialogHeader>
				<div className="grid gap-4 py-4">
					<div className="relative">
						<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
						<Input
							type="search"
							placeholder="Search students by name or email..."
							className="pl-8"
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							disabled={loading}
						/>
					</div>

					{error && (
						<div className="text-sm text-destructive bg-destructive/10 p-2 rounded-md">
							{error}
						</div>
					)}

					<ScrollArea className="h-[300px] rounded-md border p-2">
						{loading ? (
							<div className="flex items-center justify-center py-8">
								<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
								<span className="ml-2 text-sm text-muted-foreground">
									Loading students...
								</span>
							</div>
						) : filteredStudents.length > 0 ? (
							filteredStudents.map((student) => {
								const isEnrolled = enrolledStudentIds.has(student.id);
								return (
									<div
										key={student.id}
										className={`flex items-center space-x-2 p-2 rounded-md ${
											isEnrolled
												? "bg-muted/30 opacity-60"
												: "hover:bg-muted/50"
										}`}
									>
										<Checkbox
											id={`student-${student.id}`}
											checked={selectedStudents.has(student.id)}
											onCheckedChange={() => handleToggleStudent(student.id)}
											disabled={isEnrolled}
										/>
										<Label
											htmlFor={`student-${student.id}`}
											className={`flex-1 ${
												isEnrolled ? "cursor-default" : "cursor-pointer"
											}`}
										>
											<div className="font-medium">{student.full_name}</div>
											<div className="text-xs text-muted-foreground">
												{student.email}
												{isEnrolled && (
													<span className="ml-2 text-xs text-green-600 font-medium">
														Already enrolled
													</span>
												)}
											</div>
										</Label>
									</div>
								);
							})
						) : (
							<p className="text-center text-sm text-muted-foreground py-4">
								{loading
									? "Loading..."
									: students.length === 0
									? "No students found in your institution."
									: "No students found."}
							</p>
						)}
					</ScrollArea>
					<p className="text-sm text-muted-foreground">
						{selectedStudents.size} student(s) selected.
					</p>
				</div>
				<DialogFooter>
					<Button variant="outline" onClick={handleClose} disabled={enrolling}>
						Cancel
					</Button>
					<Button
						onClick={handleEnrollStudents}
						disabled={selectedStudents.size === 0 || enrolling}
					>
						{enrolling ? (
							<>
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								Enrolling...
							</>
						) : (
							"Enroll Selected Students"
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
