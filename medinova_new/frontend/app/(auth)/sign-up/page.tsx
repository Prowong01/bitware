"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import Logo from "@/components/ui/logo";
import { ScrollArea } from "@radix-ui/react-scroll-area";
import {
	InstitutionListingRequestModel,
	InstitutionModel,
} from "@/lib/models/institution-model";
import { InstitutionOperation } from "@/lib/operations/institution-operation";
import { InstitutionApprovalStatus, SortOrder } from "@/lib/models/enum";
import { Checkbox } from "@/components/ui/checkbox";
import { Search } from "lucide-react";
import { CreateUserInstitutionModel } from "@/lib/models/user-institution-model";
import { UserInstitutionOperation } from "@/lib/operations/user-institution-operation";

export default function Page() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [repeatPassword, setRepeatPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [searchTerm, setSearchTerm] = useState("");
	const [institutions, setInstitutions] = useState<InstitutionModel[]>([]);
	const [selectedInstitutions, setSelectedInstitutions] = useState<Set<string>>(
		new Set()
	);
	const router = useRouter();

	const institutionOperation = new InstitutionOperation();
	const userInstitutionOperation = new UserInstitutionOperation();

	const handleSignUp = async (e: React.FormEvent) => {
		e.preventDefault();
		const supabase = createClient();
		setIsLoading(true);
		setError(null);

		if (password !== repeatPassword) {
			setError("Passwords do not match");
			setIsLoading(false);
			return;
		}

		try {
			const { data, error } = await supabase.auth.signUp({
				email,
				password,
				options: {
					emailRedirectTo: `${window.location.origin}/student/dashboard`,
				},
			});
			if (error) throw error;

			if (data.user && selectedInstitutions.size > 0) {
				const models: CreateUserInstitutionModel[] = Array.from(
					selectedInstitutions
				).map((institutionId) => ({
					profile_id: data.user!.id,
					institution_id: institutionId,
					status: InstitutionApprovalStatus.PENDING,
				}));

				await userInstitutionOperation.bulkCreateUserInstitutions(models);
			}

			router.push("/sign-up-success");
		} catch (error: unknown) {
			setError(error instanceof Error ? error.message : "An error occurred");
		} finally {
			setIsLoading(false);
		}
	};

	const fetchInstitutions = async () => {
		try {
			const model: InstitutionListingRequestModel = {
				skip: null,
				take: null,
				search: searchTerm,
				sortBy: "name",
				sortOrder: SortOrder.ASC,
			};

			const result = await institutionOperation.getInstitutions(model);

			setInstitutions(result.data);
		} catch (err) {
			console.error("Error fetching institutions:", err);
		}
	};

	const handleToggleInstitution = (institutionId: string) => {
		return (checked: boolean) => {
			const updatedSet = new Set(selectedInstitutions);
			if (checked) {
				updatedSet.add(institutionId);
			} else {
				updatedSet.delete(institutionId);
			}
			setSelectedInstitutions(updatedSet);
		};
	};

	useEffect(() => {
		fetchInstitutions();
	}, [searchTerm]);

	return (
		<div className="flex flex-col gap-6">
			<Card>
				<CardHeader>
					<Logo variant="dark" />
					<CardTitle className="text-2xl">Sign up</CardTitle>
					<CardDescription>Create an account</CardDescription>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleSignUp}>
						<div className="flex flex-col gap-6">
							<div className="grid gap-2">
								<Label htmlFor="email">Email</Label>
								<Input
									id="email"
									type="email"
									placeholder="me@email.com"
									required
									value={email}
									onChange={(e) => setEmail(e.target.value)}
								/>
							</div>
							<div className="grid gap-2">
								<div className="flex items-center">
									<Label htmlFor="password">Password</Label>
								</div>
								<Input
									id="password"
									type="password"
									required
									placeholder="********"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
								/>
							</div>
							<div className="grid gap-2">
								<div className="flex items-center">
									<Label htmlFor="repeat-password">Repeat Password</Label>
								</div>
								<Input
									id="repeat-password"
									type="password"
									placeholder="********"
									required
									value={repeatPassword}
									onChange={(e) => setRepeatPassword(e.target.value)}
								/>
							</div>
							<div>
								<div className="flex items-center">
									<Label htmlFor="institution">Institution</Label>
									<Label className="ml-2 text-xs text-muted-foreground font-normal">
										(Optional)
									</Label>
								</div>
								<Card className="rounded-sm mt-2 p-2 max-h-52">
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

									{searchTerm.trim().length === 0 ? (
										<div className="p-1 text-xs text-muted-foreground">
											Search and join your educational institution
										</div>
									) : (
										<ScrollArea>
											{institutions.length === 0 ? (
												<div className="p-1 text-xs text-muted-foreground">
													No educational institution found
												</div>
											) : (
												institutions.map((institution) => {
													return (
														<div
															key={institution.id}
															className="flex items-center space-x-2 p-2 rounded-md"
														>
															<Checkbox
																id={`institution-${institution.id}`}
																checked={selectedInstitutions.has(institution.id)}
																onCheckedChange={handleToggleInstitution(
																	institution.id
																)}
															></Checkbox>
															<Label
																htmlFor={`institution-${institution.id}`}
																className="flex-1 font-medium"
															>
																{institution.name}
															</Label>
														</div>
													);
												})
											)}
										</ScrollArea>
									)}
								</Card>
							</div>
							{error && <p className="text-sm text-red-500">{error}</p>}
							<Button type="submit" className="w-full" disabled={isLoading}>
								{isLoading ? "Creating an account..." : "Sign up"}
							</Button>
						</div>
						<div className="mt-4 text-center text-sm">
							Already have an account?{" "}
							<Link href="/login" className="underline underline-offset-4">
								Login
							</Link>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
