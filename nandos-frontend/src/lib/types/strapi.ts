// Generic Strapi API response wrapper
export interface StrapiResponse<T> {
	data: T;
	meta: {
		pagination?: {
			page: number;
			pageSize: number;
			pageCount: number;
			total: number;
		};
	};
}

// Strapi image structure
export interface StrapiImage {
	id: number;
	url: string;
	alternativeText?: string;
	width: number;
	height: number;
	formats?: {
		thumbnail?: StrapiImageFormat;
		small?: StrapiImageFormat;
		medium?: StrapiImageFormat;
		large?: StrapiImageFormat;
	};
}

export interface StrapiImageFormat {
	url: string;
	width: number;
	height: number;
}
