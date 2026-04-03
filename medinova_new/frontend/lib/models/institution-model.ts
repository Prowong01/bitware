import { BaseListingRequestModel } from "./base-model";

// Entity Model
export interface Institution {
	id: string;
	name: string;
	domain: string;
	subscription_tier: string | null;
	created_at: string | null;
	updated_at: string | null;
	is_deleted: boolean;
	deleted_at: string | null;
}

// DTO
export interface CreateInstitutionModel {
	name: string;
	domain: string;
	subscription_tier: string | null;
}

export interface UpdateInstitutionModel {
	name?: string;
	domain?: string;
	subscription_tier?: string | null;
}

export interface InstitutionModel {
	id: string;
	name: string;
	domain: string;
	subscription_tier: string | null;
	created_at: string | null;
	updated_at: string | null;
}

// Request Models
export interface InstitutionListingRequestModel
	extends BaseListingRequestModel {
	sortBy: "name" | "domain" | "subscription_tier" | "created_at";
	search: string | null;
}
