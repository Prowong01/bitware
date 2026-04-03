"use client";

import { useUser } from "@/contexts/user-context";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface StudentProtectedRouteProps {
	children: React.ReactNode;
}

export default function StudentProtectedRoute({
	children,
}: StudentProtectedRouteProps) {
	const { user, loading, profile } = useUser();
	const router = useRouter();

	useEffect(() => {
		if (!loading && !user) {
			router.push("/login");
		}

		if (!loading && user && profile.role !== "student") {
			router.push(`/${profile.role}/dashboard`); // Redirect to the appropriate dashboard based on role
		}
	}, [loading, user, profile, router]);

	if (loading) {
		return (
			<div className="p-6 flex items-center justify-center">
				<Loader2 className="h-8 w-8 animate-spin" />
			</div>
		);
	}

	return <>{children}</>;
}
