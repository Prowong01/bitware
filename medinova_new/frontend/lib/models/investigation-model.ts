import {
	InvestigationCategory,
	InvestigationStatus,
	InvestigationType,
} from "./enum";

// Entity Model
export interface Investigation {
	id: string;
	name: string;
	type: InvestigationType | null;
	category: InvestigationCategory | null;
	duration: number | null; // in minutes
	created_at: string | null;
	default_result: string | null;
	is_deleted: boolean;
	deleted_at: string | null;
}

// DTO
export interface CreateInvestigationModel {
	name: string;
	type: InvestigationType | null;
	category: InvestigationCategory | null;
	duration: number | null; // in minutes
	default_result: string | null;
}

export interface UpdateInvestigationModel {
	name?: string;
	type?: InvestigationType | null;
	category?: InvestigationCategory | null;
	duration?: number | null; // in minutes
	default_result?: string | null;
}

export interface InvestigationModel {
	id: string;
	name: string;
	type: InvestigationType | null;
	category: InvestigationCategory | null;
	duration: number | null; // in minutes
	default_result: string | null;
	created_at: string | null;
	updated_at: string | null;
}

// Extended Model for UI
export interface SimulationInvestigationResult {
	investigation_id: string;
	status: InvestigationStatus;
	type: InvestigationType | null;
	results?: string;
	ordered_at: string;
	completed_at?: string;
}

export interface BloodTestResult {
	name: string;
	value: string;
	reference_range_default: string;
	reference_range_female: string;
	unit: string;
}
