import { StandardResponseModel } from "../models/base-model";
import {
	CaseGenerationRequest,
	CaseGenerationResponse,
} from "../models/case-model";
import {
	FirstMessageRequest,
	FirstMessageResponse,
	PatientSimulationRequest,
	PatientSimulationResponse,
	ScoringRequest,
	ScoringResponse,
	SessionActionLogRequest,
	SessionActionLogResponse,
	SessionCompletionRequest,
	SessionCompletionResponse,
	SessionDataRequest,
	SessionDataResponse,
} from "../models/session-model";

export class LLMService {
	private apiUrl: string;
	private headers: HeadersInit;

	constructor() {
		this.apiUrl =
			process.env.NEXT_PUBLIC_BACKEND_API_URL || "https://localhost:3001";
		this.headers = {
			"Content-Type": "application/json",
			"X-API-Key": process.env.NEXT_PUBLIC_BACKEND_API_KEY || "",
		};
	}

	// Case Generation
	async generateCase(
		model: CaseGenerationRequest
	): Promise<CaseGenerationResponse> {
		const response: Response = await fetch(
			`${this.apiUrl}/api/v1/cases/generate`,
			{
				method: "POST",
				headers: this.headers,
				body: JSON.stringify(model),
			}
		);

		if (!response.ok) {
			const error = await response.json();
			throw new Error(`Error generating case: ${error.message}`);
		}

		const data: StandardResponseModel<CaseGenerationResponse> =
			await response.json();

		return data.result;
	}

	// Patient Simulation
	async simulatePatientChat(
		model: PatientSimulationRequest
	): Promise<PatientSimulationResponse> {
		const response: Response = await fetch(
			`${this.apiUrl}/api/v1/simulation/chat`,
			{
				method: "POST",
				headers: this.headers,
				body: JSON.stringify(model),
			}
		);

		if (!response.ok) {
			const error = await response.json();
			throw new Error(`Error simulating patient chat: ${error.message}`);
		}

		const data: StandardResponseModel<PatientSimulationResponse> =
			await response.json();

		return data.result;
	}

	async generateFirstMessage(
		model: FirstMessageRequest
	): Promise<FirstMessageResponse> {
		const response: Response = await fetch(
			`${this.apiUrl}/api/v1/simulation/first-message`,
			{
				method: "POST",
				headers: this.headers,
				body: JSON.stringify(model),
			}
		);

		if (!response.ok) {
			const error = await response.json();
			throw new Error(`Error generating first message: ${error.message}`);
		}

		const data: StandardResponseModel<FirstMessageResponse> =
			await response.json();

		return data.result;
	}

	async completeSession(
		model: SessionCompletionRequest
	): Promise<SessionCompletionResponse> {
		const response: Response = await fetch(
			`${this.apiUrl}/api/v1/simulation/complete`,
			{
				method: "POST",
				headers: this.headers,
				body: JSON.stringify(model),
			}
		);

		if (!response.ok) {
			const error = await response.json();
			throw new Error(`Error completing session: ${error.message}`);
		}

		const data: StandardResponseModel<SessionCompletionResponse> =
			await response.json();

		return data.result;
	}

	async saveData(model: SessionDataRequest): Promise<SessionDataResponse> {
		const response: Response = await fetch(
			`${this.apiUrl}/api/v1/simulation/save-data`,
			{
				method: "POST",
				headers: this.headers,
				body: JSON.stringify(model),
			}
		);

		if (!response.ok) {
			const error = await response.json();
			throw new Error(`Error logging session action: ${error.message}`);
		}

		const data: StandardResponseModel<SessionActionLogResponse> =
			await response.json();

		return data.result;
	}

	async logSessionAction(
		model: SessionActionLogRequest
	): Promise<SessionActionLogResponse> {
		const response: Response = await fetch(
			`${this.apiUrl}/api/v1/simulation/log-action`,
			{
				method: "POST",
				headers: this.headers,
				body: JSON.stringify(model),
			}
		);

		if (!response.ok) {
			const error = await response.json();
			throw new Error(`Error logging session action: ${error.message}`);
		}

		const data: StandardResponseModel<SessionActionLogResponse> =
			await response.json();

		return data.result;
	}

	// Scoring
	async scoreSession(model: ScoringRequest): Promise<ScoringResponse> {
		const response: Response = await fetch(
			`${this.apiUrl}/api/v1/scoring/score-session`,
			{
				method: "POST",
				headers: this.headers,
				body: JSON.stringify(model),
			}
		);

		if (!response.ok) {
			const error = await response.json();
			throw new Error(`Error scoring session: ${error.message}`);
		}

		const data: StandardResponseModel<ScoringResponse> = await response.json();

		return data.result;
	}
}
