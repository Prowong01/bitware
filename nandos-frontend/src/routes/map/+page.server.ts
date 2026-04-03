import { getRestaurants } from '$lib/server/restaurant.service';
import type { RestaurantWithCoordinates } from '$lib/types/restaurant';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, url }) => {
	const restaurants = await getRestaurants(cookies, url);

	// Filter restaurants that have coordinates from Strapi
	const restaurantsWithCoordinates: RestaurantWithCoordinates[] = restaurants
		.filter((r) => r.latitude != null && r.longitude != null)
		.map((r) => ({
			...r,
			latitude: r.latitude!,
			longitude: r.longitude!
		}));

	return {
		restaurants: restaurantsWithCoordinates
	};
};
