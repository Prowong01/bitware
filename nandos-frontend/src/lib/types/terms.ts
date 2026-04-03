// Strapi response structure for Terms
export interface StrapiTerm {
	id: number;
	documentId: string;
	title: string;
	startDate: string;
	endDate: string;
	content: string;
	createdAt: string;
	updatedAt: string;
	publishedAt: string;
	locale: string;
}

// Frontend Term model (transformed from Strapi)
export interface Term {
	id: string;
	documentId: string;
	title: string;
	content: string;
	date: string;
	image?: string;
}
