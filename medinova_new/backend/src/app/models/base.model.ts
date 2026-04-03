import { Result } from './enum/general';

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

export interface CookieResponse {
	name: string;
	data: string;
	httpOnly: boolean;
	secure: boolean;
	maxAge: number;
}

export class ServiceResponse<T> {
	private result: Result;
	private data: T | null;
	private error: Error | null;
	private cookies: CookieResponse[];

	constructor() {
		this.result = Result.SUCCEEDED;
		this.data = null;
		this.error = null;
		this.cookies = [];
	}

	addError(error: Error) {
		this.result = Result.FAILED;
		this.error = error;
	}

	addCookie(cookie: CookieResponse) {
		this.cookies.push(cookie);
	}

	setData(data: T) {
		this.data = data;
	}

	build() {
		return {
			result: this.result,
			data: this.data,
			error: this.error,
			cookies: this.cookies
		};
	}
}
