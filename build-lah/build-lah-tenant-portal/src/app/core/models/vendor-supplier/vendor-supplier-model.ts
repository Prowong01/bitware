import { AttachmentResponseModel } from '../attachment/attachment-model';
import { AttachmentContentCategory } from '../attachment/enum';
import { ListingRequestModel } from '../base.model';
import { ThirdPartyType } from './enum';

// request models
export interface GetVendorSupplierListingRequestModel extends ListingRequestModel {
	categoryIds?: string[];
}

export interface CreateVendorSupplierRequestModel {
	type: ThirdPartyType;
	contactPerson: string;
	countryCode: string;
	phoneNumber: string;
	companyName: string;
	description?: string;
	addressLine1: string;
	addressLine2?: string;
	postalCode: string;
	city: string;
	state: string;
	country: string;
	bank: string;
	accountNumber: string;
	accountName: string;
	remarks?: string;
	categoryIds: string[];
}

export interface UpdateVendorSupplierRequestModel {
	id: string;
	type: ThirdPartyType;
	contactPerson: string;
	countryCode: string;
	phoneNumber: string;
	companyName: string;
	description?: string;
	addressLine1: string;
	addressLine2?: string;
	postalCode: string;
	city: string;
	state: string;
	country: string;
	bank: string;
	accountNumber: string;
	accountName: string;
	remarks?: string;
	categoryIds: string[];
}

export interface GetVendorFeedbackListRequestModel {
	vendorSupplierId: string;
}

export interface CreateVendorFeedbackRequestModel {
	vendorSupplierId: string;
	comment: string;
}

export interface GetCatalogueListingRequestModel extends ListingRequestModel {
	vendorSupplierId: string;
}

export interface CreateCatalogueRequestModel {
	vendorSupplierId: string;
	name: string;
	file: File;
}

export interface UpdateCatalogueRequestModel {
	id: string;
	name: string;
	file: File;
}

export interface BulkDeleteCatalogueRequestModel {
	catalogueIds: string[];
}

// response models
export interface GetVendorSupplierListingResponseModel {
	id: string;
	contactPerson: string;
	phoneNumber: string;
	companyName: string;
	categories: GetVendorSupplierCategoryResponseModel[];
}

export interface GetVendorSupplierResponseModel {
	id: string;
	type: ThirdPartyType;
	contactPerson: string;
	countryCode: string;
	phoneNumber: string;
	companyName: string;
	description?: string;
	addressLine1: string;
	addressLine2?: string;
	postalCode: string;
	city: string;
	state: string;
	country: string;
	bank: string;
	accountNumber: string;
	accountName: string;
	remarks: string;
	categories: GetVendorSupplierCategoryResponseModel[];
	createdAt: Date;
	modifiedAt?: Date;
}

export interface CreateVendorSupplierResponseModel {
	id: string;
	type: ThirdPartyType;
	contactPerson: string;
	countryCode: string;
	phoneNumber: string;
	companyName: string;
	description?: string;
	addressLine1: string;
	addressLine2?: string;
	postalCode: string;
	city: string;
	state: string;
	country: string;
	bank: string;
	accountNumber: string;
	accountName: string;
	remarks: string;
	categories: GetVendorSupplierCategoryResponseModel[];
	createdAt: Date;
}

export interface UpdateVendorSupplierResponseModel {
	id: string;
	type: ThirdPartyType;
	name: string;
	contactPerson: string;
	countryCode: string;
	phoneNumber: string;
	companyName: string;
	addressLine1: string;
	addressLine2?: string;
	postalCode: string;
	city: string;
	state: string;
	country: string;
	bank: string;
	accountNumber: string;
	accountName: string;
	remarks: string;
	categories: GetVendorSupplierCategoryResponseModel[];
	createdAt: Date;
}

export interface GetVendorFeedbackListResponseModel {
	id: string;
	comment: string;
	authorName: string;
	authorProfileImageUrl: string | null;
	createdAt: Date;
}

export interface CreateVendorFeedbackResponseModel {
	id: string;
	vendorSupplierId: string;
	comment: string;
	createdBy: string;
	createdAt: Date;
}

export interface GetCatalogueListingResponseModel {
	id: string;
	name: string;
	attachment: AttachmentResponseModel;
	createdAt: Date;
}

export interface GetCatalogueResponseModel {
	id: string;
	vendorSupplierId: string;
	name: string;
	attachment: AttachmentResponseModel;
	createdAt: Date;
	modifiedAt?: Date;
}

export interface CreateCatalogueResponseModel {
	id: string;
	vendorSupplierId: string;
	name: string;
	attachment: AttachmentResponseModel;
	createdAt: Date;
}

export interface UpdateCatalogueResponseModel {
	id: string;
	vendorSupplierId: string;
	name: string;
	attachment: AttachmentResponseModel;
	modifiedAt?: Date;
}

export interface BulkDeleteCatalogueResponseModel {
	totalCatalogues: number;
	successCount: number;
	failureCount: number;
	results: BulkDeleteCatalogueResultModel[];

	allSuccessful: boolean;
	partialSuccess: boolean;
	allFailed: boolean;
}

// sub models
export interface GetVendorSupplierCategoryResponseModel {
	id: string;
	name: string;
}

export interface BulkDeleteCatalogueResultModel {
	categoryId: string;
	success: boolean;
	errorMessage?: string;
}
