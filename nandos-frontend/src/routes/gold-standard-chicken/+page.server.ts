import type { Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getGscSettings } from '$lib/server/gsc.service';

export const load: PageServerLoad = async ({ cookies, url }) => {
	const gscSettings = await getGscSettings(cookies, url);
	return { gscSettings };
};

export const actions: Actions = {};
