// Product group enum matching Strapi schema
export type ProductGroup =
	| 'Snacks'
	| 'PeriPeri Wings'
	| 'PeriPeri Bowls'
	| 'PeriPeri Chicken'
	| 'Burgers and Wraps'
	| 'Sides'
	| 'Seasonal Sides'
	| 'Add-ons'
	| 'Designer Drinks'
	| 'Bottomless Drinks'
	| 'More Drinks'
	| 'Desserts'
	| 'Nandinos (Kids Meal)';

// Price item from Strapi
export interface PriceItem {
	Price: number;
	Description: string;
}

// Transformed price group for frontend - dynamic keys based on Description
export type PriceGroup = Record<string, number>;

// Raw Strapi response structure
export interface StrapiMenuItem {
	id: number;
	documentId: string;
	productCode: string;
	productName: string;
	productDescription: string | null;
	productGroup: ProductGroup;
	isNew: boolean;
	isV: boolean; // Vegetarian
	isM: boolean; // Medium spice?
	isP: boolean; // Popular?
	imageUrl: string;
	country: 'MY' | 'SG' | null;
	priceGroup: PriceItem[] | null;
	isSharing: boolean | null;
	createdAt: string;
	updatedAt: string;
	publishedAt: string;
}

// Frontend MenuItem (transformed)
export interface MenuItem {
	id: string;
	documentId: string;
	productCode: string;
	productName: string;
	productDescription: string | null;
	productGroup: ProductGroup;
	isNew: boolean;
	isVegetarian: boolean;
	isM: boolean;
	isPopular: boolean;
	imageUrl: string;
	country: 'MY' | 'SG' | null;
	priceGroup: PriceGroup | null;
	isSharing: boolean;
}
