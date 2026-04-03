import type { StrapiImage } from './strapi';

// Strapi response structure for Article
export interface StrapiArticle {
	id: number;
	documentId: string;
	title: string;
	content: string;
	publishedAt: string;
	createdAt: string;
	updatedAt: string;
	imageUrl?: StrapiImage;
}

// Frontend Article model (transformed from Strapi)
export interface Article {
	id: string;
	documentId: string;
	title: string;
	content: string;
	date: string;
	image?: string;
}
