import type { Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getPeriPeriDiscountSettings } from '$lib/server/periperi.service';

export const load: PageServerLoad = async ({ cookies, url }) => {
	const periPeriDiscountSettings = await getPeriPeriDiscountSettings(cookies, url);
	return { periPeriDiscountSettings };
};

export const actions: Actions = {};
