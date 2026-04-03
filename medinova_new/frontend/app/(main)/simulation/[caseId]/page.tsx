"use client";

import { Suspense, useEffect } from "react";
import { SimulationDataLoader } from "@/components/simulation/simulation-data-loader";
import StudentProtectedRoute from "@/components/auth/student-protected-route";

export default function SimulationPage() {
	useEffect(() => {
		history.pushState({ guard: true, t: Date.now() }, "", window.location.href);

		const handlePopState = () => {
			const ok = window.confirm(
				"Are you sure you want to leave the simulation? Your progress may be lost."
			);

			if (!ok) {
				history.pushState(
					{ guard: true, t: Date.now() },
					"",
					window.location.href
				);
			} else {
				window.location.href = "/student/assigned-cases/";
			}
		};

		window.addEventListener("popstate", handlePopState);

		return () => {
			window.removeEventListener("popstate", handlePopState);
		};
	}, []);

	return (
		<StudentProtectedRoute>
			<div className="light bg-white text-gray-900 min-h-screen">
				<Suspense fallback={<div>Loading simulation...</div>}>
					<SimulationDataLoader />
				</Suspense>
			</div>
		</StudentProtectedRoute>
	);
}
