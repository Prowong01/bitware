"use client";

import EducatorProtectedRoute from "@/components/auth/educator-protected-route";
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
import { useUser } from "@/contexts/user-context";
import { UserDetails } from "@/lib/models/user-model";
import { UserOperation } from "@/lib/operations/user-operation";
import { Save } from "lucide-react";
import { useEffect, useState } from "react";

export default function EducatorSettingsPage() {
	const [formData, setFormData] = useState<UserDetails>({
		email: "",
		full_name: "",
		avatar_url: null,
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const { profile } = useUser();

	const handleSaveChanges = async () => {
		const userOperation = new UserOperation();

		try {
			setLoading(true);
			await userOperation.updateUserProfile(profile.id, formData);
			setLoading(false);
			setError(null);
			window.location.reload();
		} catch (error) {
			console.error("Error updating user profile:", error);
			setError("Failed to update user profile");
		}
	};

	useEffect(() => {
		const populateData = async () => {
			if (!profile) return;

			setFormData({
				full_name: profile.user_details.full_name || "",
				email: profile.user_details.email || "",
				avatar_url: profile.user_details.avatar_url || null,
			});
		};

		populateData();
	}, [profile]);

	return (
		<EducatorProtectedRoute>
			<div className="space-y-6 p-6">
				<header className="flex items-center justify-between">
					<div>
						<h1 className="text-2xl font-bold">Settings</h1>
						<p className="text-muted-foreground">
							Manage your educator account settings.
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
					</CardContent>
					<CardFooter className="flex gap-2">
						{error && <p className="text-red-500">{error}</p>}
						<Button onClick={handleSaveChanges} disabled={loading}>
							<Save className="h-4 w-4 mr-2" />
							{loading ? "Saving..." : "Save Changes"}
						</Button>
					</CardFooter>
				</Card>
			</div>
		</EducatorProtectedRoute>
	);
}
