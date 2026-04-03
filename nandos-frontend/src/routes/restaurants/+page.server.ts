import { getRestaurantsByState } from '$lib/server/restaurant.service';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, url }) => {
	const restaurantsByState = await getRestaurantsByState(cookies, url);

	return {
		restaurantsByState
	};
};
