import { InvestigationModel } from "./investigation-model";

// Entity Model
export interface CaseInvestigation {
	id: string;
	case_id: string;
	investigation_id: string;
	result: string | null;
	created_at: string | null;
	updated_at: string | null;
	is_deleted: boolean;
	deleted_at: string | null;
}

// DTO
export interface CreateCaseInvestigationModel {
	case_id: string;
	investigation_id: string;
	result: string | null;
}

export interface UpdateCaseInvestigationModel {
	result?: string | null;
}

export interface CaseInvestigationModel {
	id: string;
	case_id: string;
	investigation: InvestigationModel;
	result: string | null;
}
