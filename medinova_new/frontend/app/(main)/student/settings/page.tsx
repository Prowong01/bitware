"use client";

import StudentProtectedRoute from "@/components/auth/student-protected-route";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useUser } from "@/contexts/user-context";
import { InstitutionApprovalStatus, SortOrder } from "@/lib/models/enum";
import {
	InstitutionListingRequestModel,
	InstitutionModel,
} from "@/lib/models/institution-model";
import { CreateUserInstitutionModel } from "@/lib/models/user-institution-model";
import { UserDetails } from "@/lib/models/user-model";
import { InstitutionOperation } from "@/lib/operations/institution-operation";
import { UserInstitutionOperation } from "@/lib/operations/user-institution-operation";
import { UserOperation } from "@/lib/operations/user-operation";
import { Save, Search } from "lucide-react";
import { useEffect, useState } from "react";

export default function StudentSettingsPage() {
	const [institutions, setInstitutions] = useState<InstitutionModel[]>([]);
	const [selectedInstitutions, setSelectedInstitutions] = useState<
		{ id: string; isDisabled: boolean; isPending?: boolean }[]
	>([]);
	const [formData, setFormData] = useState<UserDetails>({
		email: "",
		full_name: "",
		avatar_url: null,
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [searchTerm, setSearchTerm] = useState("");
	const [success, setSuccess] = useState<string | null>(null);

	const { profile } = useUser();

	const fetchData = async () => {
		if (!profile) return;

		const institutionOperation = new InstitutionOperation();
		const userInstitutionOperation = new UserInstitutionOperation();

		const model: InstitutionListingRequestModel = {
			skip: null,
			take: null,
			search: searchTerm,
			sortBy: "name",
			sortOrder: SortOrder.ASC,
		};
		const institutions = await institutionOperation.getInstitutions(model);
		setInstitutions(institutions.data);

		const appliedInstitutions =
			await userInstitutionOperation.getUserInstitutionsByProfileId(profile.id);

		setSelectedInstitutions(
			appliedInstitutions.map((inst) => ({
				id: inst.institution.id,
				isDisabled: true,
				isPending: inst.status === InstitutionApprovalStatus.PENDING,
			}))
		);

		populateData();
	};

	const handleToggleInstitution = (institutionId: string) => {
		return (checked: boolean) => {
			if (checked) {
				setSelectedInstitutions([
					...selectedInstitutions,
					{ id: institutionId, isDisabled: false },
				]);
			} else {
				setSelectedInstitutions(
					selectedInstitutions.filter((inst) => inst.id !== institutionId)
				);
			}
		};
	};

	const checkDisabled = (institutionId: string) => {
		const institution = selectedInstitutions.find(
			(inst) => inst.id === institutionId
		);
		return institution ? institution.isDisabled : false;
	};

	const handleSaveChanges = async () => {
		if (!profile) return;

		const userOperation = new UserOperation();
		const userInstitutionOperation = new UserInstitutionOperation();

		try {
			setLoading(true);
			setSuccess(null);
			setError(null);
			await userOperation.updateUserProfile(profile.id, formData);

			const model: CreateUserInstitutionModel[] = selectedInstitutions
				.filter((inst) => !inst.isDisabled)
				.map((inst) => ({
					profile_id: profile.id,
					institution_id: inst.id,
					status: InstitutionApprovalStatus.PENDING,
				}));

			if (model.length > 0) {
				await userInstitutionOperation.bulkCreateUserInstitutions(model);
			}

			setLoading(false);
			setError(null);
			setSuccess("Profile updated successfully");

			setTimeout(() => {
				window.location.reload();
			}, 1500);
		} catch (error) {
			console.error("Error updating user profile:", error);
			setError("Failed to update user profile");
			setSuccess(null);
			setLoading(false);
		}
	};

	const populateData = async () => {
		if (!profile) return;

		setFormData({
			full_name: profile.user_details.full_name || "",
			email: profile.user_details.email || "",
			avatar_url: profile.user_details.avatar_url || null,
		});
	};

	useEffect(() => {
		fetchData();
	}, [profile, searchTerm]);

	return (
		<StudentProtectedRoute>
			<div className="space-y-6 p-6">
				<header className="flex items-center justify-between">
					<div>
						<h1 className="text-2xl font-bold">Settings</h1>
						<p className="text-muted-foreground">
							Manage your account settings.
						</p>
					</div>
				</header>

				<Card className="bg-brand-slate-blue/5">
					{/*<CardHeader>
						<CardTitle>User Details</CardTitle>
						<CardDescription>Edit your user details here.</CardDescription>
					</CardHeader>*/}
					<CardContent className="space-y-6 p-6">
						<div className="space-y-2">
							<Label htmlFor="full_name">Name</Label>
							<Input
								id="full_name"
								type="text"
								className="bg-background"
								value={formData.full_name}
								onChange={(e) =>
									setFormData({ ...formData, full_name: e.target.value })
								}
								placeholder="Enter your full name"
							></Input>
						</div>
						<div className="space-y-2">
							<Label htmlFor="institutions">Institutions</Label>
							<Card className="rounded-md p-2">
								<div className="relative">
									<Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
									<Input
										type="search"
										placeholder="Search institutions by name..."
										className="pl-8"
										value={searchTerm}
										onChange={(e) => setSearchTerm(e.target.value)}
									/>
								</div>
								<ScrollArea>
									{institutions.map((institution) => {
										return (
											<div
												key={institution.id}
												className="flex items-center space-x-2 p-2 rounded-md"
											>
												<Checkbox
													id={`institution-${institution.id}`}
													checked={selectedInstitutions.some(
														(inst) => inst.id === institution.id
													)}
													onCheckedChange={handleToggleInstitution(
														institution.id
													)}
													disabled={checkDisabled(institution.id)}
												></Checkbox>
												<Label
													htmlFor={`institution-${institution.id}`}
													className="flex-1 font-medium space-x-2"
												>
													<span>{institution.name}</span>
													{selectedInstitutions.some(
														(inst) =>
															inst.id === institution.id && inst.isPending
													) && (
														<Badge className="w-fit">
															<span className="text-yellow-500">Pending</span>
														</Badge>
													)}
												</Label>
											</div>
										);
									})}
								</ScrollArea>
							</Card>
						</div>
					</CardContent>
					<CardFooter className="flex flex-col items-start gap-2">
						<Button
							onClick={handleSaveChanges}
							disabled={loading || success !== null}
						>
							<Save className="h-4 w-4 mr-2" />
							{loading ? "Saving..." : "Save Changes"}
						</Button>
						{error && <p className="text-red-500">{error}</p>}
						{success && <p className="text-green-500">{success}</p>}
					</CardFooter>
				</Card>
			</div>
		</StudentProtectedRoute>
	);
}
