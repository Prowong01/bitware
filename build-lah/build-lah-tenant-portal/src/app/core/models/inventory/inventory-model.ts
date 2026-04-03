import { ListingRequestModel } from '../base.model';

// request models
export interface CreateInventoryItemRequestModel {
	name: string;
	description: string;
	unit: number;
	pricePerUnit: number;
	rateChangeable: boolean;
	tax?: boolean;
	complimentaryGift?: boolean;
}

export interface GetInventoryItemListingRequestModel extends ListingRequestModel {}

export interface UpdateInventoryItemRequestModel {
	id: string;
	name: string;
	description: string;
	unit: number;
	pricePerUnit: number;
	rateChangeable: boolean;
	tax?: boolean;
	complimentaryGift?: boolean;
}

export interface GetInventoryCategoryListingRequestModel extends ListingRequestModel {}

export interface CreateInventoryCategoryRequestModel {
	name: string;
	displayOrder: number;
}

export interface UpdateInventoryCategoryRequestModel {
	id: string;
	name: string;
	displayOrder: number;
}

// response models
export interface GetInventoryItemResponseModel {
	id: string;
	name: string;
	description: string;
	unit: string;
	pricePerUnit: number;
	rateChangeable: boolean;
	tax?: boolean;
	complimentaryGift?: boolean;
}

export interface GetInventoryCategoryNameResponseModel {
	id: string;
	name: string;
}

export interface GetInventoryCategoryResponseModel {
	id: string;
	name: string;
	displayOrder: number;
	createAt?: Date;
	modifiedAt?: Date;
}

export interface BatchUploadItemResponseModel {
	totalRows: number;
	successCount: number;
	editedCount: number;
	skippedCount: number;
	errorCount: number;
	errors: BatchUploadError[];
	skipped: BatchUploadSkippedItem[];
}

export interface BatchUploadCategoryResponse {
	totalRows: number;
	successCount: number;
	editedCount: number;
	skippedCount: number;
	errorCount: number;
	errors: BatchUploadError[];
	skipped: BatchUploadSkippedItem[];
}

export interface BatchUploadError {
	row: number;
	field: string;
	message: string;
}

export interface BatchUploadSkippedItem {
	row: number;
	name: string;
	reason: string;
}

export interface ItemUnitResponseModel {
	id: number;
	unitName: string;
	unit: string;
	isActive: boolean;
}
