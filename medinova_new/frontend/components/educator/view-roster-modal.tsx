"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Mail, Calendar, UserCheck } from "lucide-react";
import { useUser } from "@/contexts/user-context";
import { ClassEnrollmentOperation } from "@/lib/operations/class-enrollment-operation";
import { StudentRosterData } from "@/lib/models/user-model";

interface ViewRosterModalProps {
	isOpen: boolean;
	onClose: () => void;
	classId: string;
	className: string;
}

export default function ViewRosterModal({
	isOpen,
	onClose,
	classId,
	className,
}: ViewRosterModalProps) {
	const { user } = useUser();
	const [students, setStudents] = useState<StudentRosterData[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const classEnrollmentOperation = new ClassEnrollmentOperation();

	useEffect(() => {
		if (isOpen && user) {
			fetchRoster();
		}
	}, [isOpen, user, classId]);

	const fetchRoster = async () => {
		try {
			setLoading(true);
			setError(null);

			// Fetch enrolled students with their profile information
			const enrollmentsData =
				await classEnrollmentOperation.getClassEnrollmentsByClassId(classId);

			// Transform the data to extract user details
			const studentsData =
				enrollmentsData?.map((enrollment) => {
					const profile = enrollment.student;
					const userDetails = profile.user_details;

					return {
						id: enrollment.id,
						student_id: profile.id,
						enrolled_at: enrollment.enrolled_at,
						full_name: userDetails.full_name || "Name not provided",
						email: userDetails.email || "No email provided",
						role: profile.role,
					};
				}) || [];

			setStudents(studentsData);
		} catch (err) {
			console.error("Error fetching roster:", err);
			setError(err instanceof Error ? err.message : "Failed to fetch roster");
		} finally {
			setLoading(false);
		}
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<Users className="h-5 w-5" />
						Class Roster: {className}
					</DialogTitle>
					<DialogDescription>
						View all students enrolled in this class
					</DialogDescription>
				</DialogHeader>

				{loading ? (
					<div className="space-y-4">
						<div className="flex items-center justify-between">
							<Skeleton className="h-4 w-32" />
							<Skeleton className="h-4 w-24" />
						</div>
						<div className="space-y-3">
							{[...Array(5)].map((_, i) => (
								<div
									key={i}
									className="flex justify-between items-center p-4 border rounded"
								>
									<div className="space-y-2">
										<Skeleton className="h-4 w-48" />
										<Skeleton className="h-3 w-64" />
									</div>
									<Skeleton className="h-4 w-20" />
								</div>
							))}
						</div>
					</div>
				) : error ? (
					<div className="text-center py-8">
						<p className="text-destructive mb-4">{error}</p>
						<Button onClick={fetchRoster} variant="outline">
							Try Again
						</Button>
					</div>
				) : students.length === 0 ? (
					<div className="text-center py-8">
						<Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
						<p className="text-muted-foreground mb-2">
							No students enrolled in this class yet.
						</p>
						<p className="text-sm text-muted-foreground">
							Students will appear here once they enroll.
						</p>
					</div>
				) : (
					<div className="space-y-4">
						<div className="flex items-center justify-between">
							<p className="text-sm text-muted-foreground">
								<UserCheck className="h-4 w-4 inline mr-1" />
								{students.length} student{students.length !== 1 ? "s" : ""}{" "}
								enrolled
							</p>
							<Badge variant="secondary">Total: {students.length}</Badge>
						</div>

						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Student Name</TableHead>
									<TableHead>Email</TableHead>
									<TableHead>Role</TableHead>
									<TableHead className="text-right">Enrolled Date</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{students.map((student) => (
									<TableRow key={student.id}>
										<TableCell className="font-medium">
											{student.full_name}
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<Mail className="h-4 w-4 text-muted-foreground" />
												{student.email}
											</div>
										</TableCell>
										<TableCell>
											<Badge variant="outline" className="capitalize">
												{student.role}
											</Badge>
										</TableCell>
										<TableCell className="text-right">
											<div className="flex items-center justify-end gap-1">
												<Calendar className="h-4 w-4 text-muted-foreground" />
												{formatDate(student.enrolled_at)}
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				)}

				<div className="flex justify-end pt-4">
					<Button onClick={onClose} variant="outline">
						Close
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
