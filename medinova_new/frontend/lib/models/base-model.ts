import { SortOrder } from "./enum";

export interface StandardResponseModel<T> {
	result: T;
}

export interface ListingResponseModel<T> {
	result: ListingModel<T>;
}

export interface ListingModel<T> {
	pageIndex: number;
	data: T[];
	take: number; // Same as per page.
	totalCount: number;
	totalPages: number;
}

export interface BaseListingRequestModel {
	skip: number | null;
	take: number | null;
	sortOrder: SortOrder;
}

export interface DropdownOptionModel {
	label: string;
	value: any;
}
