import { redirect } from '@sveltejs/kit';
import { getRestaurantsByState } from '$lib/server/restaurant.service';
import { CountryCode } from '$lib/types/enum';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, cookies, url }) => {
	const { countryCode } = await parent();

	// e-Invoice page is Malaysia only - redirect Singapore users
	if (countryCode === CountryCode.SG) {
		throw redirect(302, '/');
	}

	// Fetch restaurants grouped by state for branch selection
	const restaurantsByState = await getRestaurantsByState(cookies, url);

	return {
		restaurantsByState,
		countryCode
	};
};
