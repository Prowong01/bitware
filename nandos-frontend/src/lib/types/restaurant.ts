export type MalaysianState =
	| 'Johor'
	| 'Kedah'
	| 'Kelantan'
	| 'Kuala Lumpur'
	| 'Melaka'
	| 'Negeri Sembilan'
	| 'Pahang'
	| 'Penang'
	| 'Perak'
	| 'Sabah'
	| 'Sarawak'
	| 'Selangor';

export const MALAYSIAN_STATES: MalaysianState[] = [
	'Johor',
	'Kedah',
	'Kelantan',
	'Kuala Lumpur',
	'Melaka',
	'Negeri Sembilan',
	'Pahang',
	'Penang',
	'Perak',
	'Sabah',
	'Sarawak',
	'Selangor'
];

export type RestaurantCountry = 'MY' | 'SG';

export interface Restaurant {
	id: number;
	documentId: string;
	storeName: string;
	state?: MalaysianState;
	storeAddress: string;
	storeContactNumber: string;
	storeOpeningHours: string;
	googleMapsUrl: string | null;
	wazeUrl: string | null;
	sortOrder: number;
	latitude: number | null;
	longitude: number | null;
	country: RestaurantCountry;
	useNewEInvoiceSystem?: boolean;
}

export interface RestaurantsByState {
	state: MalaysianState | 'Singapore';
	restaurants: Restaurant[];
}

export interface StrapiRestaurant {
	id: number;
	documentId: string;
	storeName: string;
	state?: MalaysianState;
	storeAddress: string;
	storeContactNumber: string;
	storeOpeningHours: string;
	googleMapsUrl: string | null;
	wazeUrl: string | null;
	sortOrder: number;
	latitude: number | null;
	longitude: number | null;
	country: RestaurantCountry;
	useNewEInvoiceSystem?: boolean;
	createdAt: string;
	updatedAt: string;
	publishedAt: string;
	locale: string;
}

/**
 * Restaurant with extracted coordinates for map display
 */
export interface RestaurantWithCoordinates extends Restaurant {
	latitude: number;
	longitude: number;
}
