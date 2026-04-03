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

export interface ListingRequestModel {
	keywords?: string;
	likeKeywords?: string;
	orderBy: string;
	isOrderByDesc: boolean;
	skip: number;
	take: number;
	currentPage: number;
}
