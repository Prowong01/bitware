import { createApiClientForServer } from '$lib/hooks/axios';
import type { Restaurant, RestaurantsByState, StrapiRestaurant } from '$lib/types/restaurant';
import { MALAYSIAN_STATES } from '$lib/types/restaurant';
import type { StrapiResponse } from '$lib/types/strapi';
import type { Cookies } from '@sveltejs/kit';

// Get country code from URL hostname
function getCountryFromUrl(url: URL): 'MY' | 'SG' {
	return url.hostname.endsWith('.sg') ? 'SG' : 'MY';
}

// Transform Strapi restaurant to frontend Restaurant model
function transformRestaurant(strapiRestaurant: StrapiRestaurant): Restaurant {
	return {
		id: strapiRestaurant.id,
		documentId: strapiRestaurant.documentId,
		storeName: strapiRestaurant.storeName,
		state: strapiRestaurant.state,
		storeAddress: strapiRestaurant.storeAddress,
		storeContactNumber: strapiRestaurant.storeContactNumber,
		storeOpeningHours: strapiRestaurant.storeOpeningHours,
		googleMapsUrl: strapiRestaurant.googleMapsUrl,
		wazeUrl: strapiRestaurant.wazeUrl,
		sortOrder: strapiRestaurant.sortOrder,
		latitude: strapiRestaurant.latitude,
		longitude: strapiRestaurant.longitude,
		country: strapiRestaurant.country,
		useNewEInvoiceSystem: strapiRestaurant.useNewEInvoiceSystem ?? false
	};
}

// Fetch all restaurants filtered by country
export async function getRestaurants(cookies: Cookies, url: URL): Promise<Restaurant[]> {
	const apiClient = createApiClientForServer(cookies, url);
	const country = getCountryFromUrl(url);

	try {
		const response = await apiClient.get<StrapiResponse<StrapiRestaurant[]>>('/api/restaurants', {
			params: {
				'filters[country][$eq]': country,
				'sort[0]': 'state:asc',
				'sort[1]': 'sortOrder:asc',
				'pagination[pageSize]': 100
			}
		});

		return response.data.data.map((restaurant) => transformRestaurant(restaurant));
	} catch (error) {
		console.error('Error fetching restaurants:', error);
		return [];
	}
}

// Fetch restaurants grouped by state
export async function getRestaurantsByState(cookies: Cookies, url: URL): Promise<RestaurantsByState[]> {
	const restaurants = await getRestaurants(cookies, url);
	const country = getCountryFromUrl(url);

	// Singapore: Single group with all restaurants
	if (country === 'SG') {
		return [{
			state: 'Singapore',
			restaurants: restaurants
		}];
	}

	// Malaysia: Group by state
	return MALAYSIAN_STATES.map((state) => ({
		state,
		restaurants: restaurants.filter((r) => r.state === state)
	}));
}
