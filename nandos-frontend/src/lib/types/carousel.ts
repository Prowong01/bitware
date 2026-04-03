import type { StrapiImage } from './strapi';
import type { CountryCode } from './enum';

// Strapi Homepage Carousel structure
export interface StrapiHomepageCarousel {
	id: number;
	documentId: string;
	desktopMedia: StrapiImage;
	mobileMedia: StrapiImage;
	buttonText?: string;
	buttonLink?: string;
	sortOrder: number;
	country: CountryCode;
	isAutoColor: boolean;
	buttonColor?: string;
	buttonTextColor?: string;
	createdAt: string;
	updatedAt: string;
	publishedAt: string;
	locale: string;
}

// Frontend carousel slide model
export interface CarouselSlide {
	id: string;
	desktopMedia: string;
	mobileMedia: string;
	buttonText?: string;
	buttonLink?: string;
	isAutoColor: boolean;
	buttonColor?: string;
	buttonTextColor?: string;
}
