"use client";

import EducatorProtectedRoute from "@/components/auth/educator-protected-route";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useUser } from "@/contexts/user-context";
import {
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Check, MoreHorizontal, Users, X } from "lucide-react";
import { useEffect, useState } from "react";
import { UserInstitutionOperation } from "@/lib/operations/user-institution-operation";
import { UserInstitutionModel } from "@/lib/models/user-institution-model";

export default function StudentApplication() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [userInstitutions, setUserInstitutions] = useState<
		UserInstitutionModel[]
	>([]);
	const { profile, loading: userLoading, error: userError } = useUser();

	const userInstitutionOperation = new UserInstitutionOperation();

	const fetchApplications = async () => {
		try {
			setLoading(true);

			if (!profile) return;

			const result =
				await userInstitutionOperation.getUserInstitutionsApplicationByInstitutionId(
					profile.profile_institutions?.[0]?.institution_id
				);

			setUserInstitutions(result);

			setError(null);
		} catch (err) {
			console.error("Error fetching sessions for review:", err);
			setError(
				err instanceof Error
					? err.message
					: "Failed to fetch sessions for review"
			);
		} finally {
			setLoading(false);
		}
	};

	const handleApproveApplication = async (id: string) => {
		try {
			await userInstitutionOperation.approveUserInstitution(id);
			fetchApplications();
		} catch (error) {
			console.error("Error confirming feedback:", error);
		}
	};

	const handleRejectApplication = async (id: string) => {
		try {
			await userInstitutionOperation.rejectUserInstitution(id);
			fetchApplications();
		} catch (error) {
			console.error("Error confirming feedback:", error);
		}
	};

	const formatDate = (dateString: string) => {
		const options: Intl.DateTimeFormatOptions = {
			year: "numeric",
			month: "long",
			day: "numeric",
		};
		return new Date(dateString).toLocaleDateString(undefined, options);
	};

	useEffect(() => {
		if (profile && !userLoading) {
			fetchApplications();
		}
	}, [profile]);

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
							<h1 className="text-2xl font-bold">New student approvals</h1>
							<p className="text-muted-foreground">
								Manage student accounts requesting to join your educational institution.
							</p>
						</div>
					</header>
					<Card>
						<CardHeader>
							<CardTitle>Error Loading Applications</CardTitle>
						</CardHeader>
						<CardContent>
							<p className="text-destructive mb-4">{displayError}</p>
							<Button onClick={fetchApplications} disabled={!profile}>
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
						<h1 className="text-2xl font-bold">Student approvals</h1>
						<p className="text-muted-foreground">
							Manage student accounts requesting to join your educational institution.
						</p>
					</div>
				</header>

				<Card className="bg-brand-slate-blue/5">
					<CardHeader>
						<CardTitle className="flex flex-row gap-2 text-2xl items-center font-semibold"><Users className="h-6 w-6" />Applications to review</CardTitle>
							<CardDescription className="text-xs">
							Only approve accounts you recognise and wish to grant access to your educational institution.
						</CardDescription>
					</CardHeader>
					<CardContent>
						{userInstitutions.length === 0 ? (
							<div className="text-center py-8">
								<p className="text-muted-foreground mb-4">
									No applications pending approval.
								</p>
							</div>
						) : (
							<Table>
								<TableHeader>
									<TableRow>
										{/* <TableHead>Student Name</TableHead> */}
										<TableHead className="text-start">Email</TableHead>
										<TableHead className="text-start">Institution</TableHead>
										<TableHead className="text-start">Request date</TableHead>
										<TableHead className="text-right">Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{userInstitutions.map((u) => (
										<TableRow key={u.id}>
											{/* <TableCell className="font-medium">
											{u.profile?.user_details.full_name}
										</TableCell> */}
											<TableCell className="text-start">
												{u.profile?.user_details.email}
											</TableCell>
											<TableCell className="text-start">
												{u.institution.name}
											</TableCell>
											<TableCell className="text-start">
												{formatDate(u.created_at)}
											</TableCell>
											<TableCell className="text-right">
												<div className="flex flex-row gap-2 items-center justify-end">
													<Button
														onClick={() => handleApproveApplication(u.id)}
													>
														<Check />
													</Button>
													<Button
														variant="red"
														onClick={() => handleRejectApplication(u.id)}
													>
														<X />
													</Button>
												</div>
												{/*<DropdownMenu>
													<DropdownMenuTrigger asChild>
														<Button variant="ghost" size="icon">
															<MoreHorizontal className="h-4 w-4" />
															<span className="sr-only">Actions</span>
														</Button>
													</DropdownMenuTrigger>
													<DropdownMenuContent align="end">
														<DropdownMenuLabel>Actions</DropdownMenuLabel>
														<DropdownMenuItem
															onClick={() => handleApproveApplication(u.id)}
														>
															Approve Application
														</DropdownMenuItem>
														<DropdownMenuItem
															onClick={() => handleRejectApplication(u.id)}
														>
															Reject Application
														</DropdownMenuItem>
													</DropdownMenuContent>
												</DropdownMenu>*/}
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						)}
					</CardContent>
				</Card>
			</div>
		</EducatorProtectedRoute>
	);
}
