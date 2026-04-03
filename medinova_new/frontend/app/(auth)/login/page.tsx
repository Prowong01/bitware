"use client";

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
import { CheckCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "@/components/ui/logo";

export default function Page() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [isRedirecting, setIsRedirecting] = useState(false);

	const router = useRouter();

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		const supabase = createClient();
		setIsLoading(true);
		setError(null);

		try {
			const { data: authData, error: authError } =
				await supabase.auth.signInWithPassword({
					email,
					password,
				});

			if (authError) throw authError;

			// Fetch user profile to get role
			const { data: profile, error: profileError } = await supabase
				.from("profiles")
				.select("role")
				.eq("id", authData.user.id)
				.single();

			if (profileError) {
				console.error("Error fetching user profile:", profileError);
			}

			// Show redirect state
			setIsRedirecting(true);

			// Redirect based on user role
			if (!profile?.role) {
				// If profile doesn't exist or has no role, redirect to login page
				router.push("/login");
				return;
			}

			switch (profile.role.toLowerCase()) {
				case "student":
					router.push("/student/dashboard");
					break;
				case "educator":
					router.push("/educator/dashboard");
					break;
				//   case 'institution_admin':
				//     router.push("/institution/dashboard");
				//     break;
				//   case 'admin':
				//   case 'super_admin':
				//     router.push("/admin/dashboard");
				//     break;
				default:
					// Default fallback if role is not recognized
					router.push("/login");
			}
		} catch (error: unknown) {
			setError(error instanceof Error ? error.message : "An error occurred");
			setIsRedirecting(false);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="flex flex-col gap-6">
			<Card>
				<CardHeader>
					<Logo variant="dark" />
					<CardTitle className="text-2xl">Login</CardTitle>
					<CardDescription>
						Enter your details below to login.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleLogin}>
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
									<Link
										href="/forgot-password"
										className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
									>
										Forgot your password?
									</Link>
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
							{error && <p className="text-sm text-red-500">{error}</p>}
							<Button
								type="submit"
								className="w-full"
								disabled={isLoading || isRedirecting}
							>
								{isLoading && (
									<>
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
										Logging in...
									</>
								)}
								{isRedirecting && (
									<>
										<CheckCircle className="mr-2 h-4 w-4" />
										Redirecting...
									</>
								)}
								{!isLoading && !isRedirecting && "Login"}
							</Button>
						</div>
						<div className="mt-4 text-center text-sm">
							Don&apos;t have an account?{" "}
							<Link href="/sign-up" className="underline underline-offset-4">
								Sign up
							</Link>
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
