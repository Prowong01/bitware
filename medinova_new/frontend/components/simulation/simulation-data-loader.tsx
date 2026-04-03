"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { notFound } from "next/navigation";
import MedicalSimulation from "./medical-simulation";
import { SessionModel } from "@/lib/models/session-model";
import { CaseOperation } from "@/lib/operations/case-operation";
import { SessionOperation } from "@/lib/operations/session-operation";
import { CaseAssignmentOperation } from "@/lib/operations/case-assignment-operation";
import { useUser } from "@/contexts/user-context";
import { CaseVisibility } from "@/lib/models/enum";

export function SimulationDataLoader() {
	const { profile } = useUser();
	const params = useParams();
	const searchParams = useSearchParams();
	const [caseData, setCaseData] = useState<any>(null);
	const [sessionData, setSessionData] = useState<SessionModel | null>(null);
	const [sessionId, setSessionId] = useState<string | undefined>(undefined);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const caseOperation = new CaseOperation();
	const sessionOperation = new SessionOperation();
	const caseAssignmentOperation = new CaseAssignmentOperation();

	useEffect(() => {
		const loadData = async () => {
			try {
				setLoading(true);
				setError(null);

				// Get parameters from Next.js hooks
				const caseId = params.caseId as string;
				const sessionIdParam = searchParams.get("session");

				// Fetch case data
				const caseData = await caseOperation.getCaseById(caseId);

				// Fetch session data if sessionIdParam is provided
				let sessionData = null;
				if (sessionIdParam) {
					// Verify that the session belongs to the assigned student for this case
					sessionData = await sessionOperation.getSessionById(sessionIdParam);
				}

				// Verify student has access to this case by checking if they're enrolled in a class that has this case assigned
				if (caseData.visibility !== CaseVisibility.PUBLIC) {
					const assignment = profile
						? await caseAssignmentOperation.verifyStudentAccessToCase(
								profile?.id,
								caseId
						  )
						: true;

					if (!assignment) {
						throw new Error(
							"You do not have access to this simulation. Please contact your educator."
						);
					}
				}

				setCaseData(caseData);
				setSessionData(sessionData);
				setSessionId(sessionIdParam);
			} catch (err) {
				console.error("Error loading simulation data:", err);
				setError(err instanceof Error ? err.message : "An error occurred");
			} finally {
				setLoading(false);
			}
		};

		loadData();
	}, [params.caseId, searchParams]);

	if (loading) {
		return (
			<div className="min-h-screen bg-gray-50 flex items-center justify-center">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-slate-blue mx-auto"></div>
					<p className="mt-4 text-gray-600">Loading simulation...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="min-h-screen bg-gray-50 flex items-center justify-center">
				<div className="text-center">
					<p className="text-red-600 mb-4">Error loading simulation: {error}</p>
					<button
						onClick={() => window.location.reload()}
						className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
					>
						Try Again
					</button>
				</div>
			</div>
		);
	}

	if (!caseData) {
		notFound();
		return null;
	}

	return (
		<MedicalSimulation
			caseData={caseData}
			sessionData={sessionData}
			sessionId={sessionId}
		/>
	);
}
