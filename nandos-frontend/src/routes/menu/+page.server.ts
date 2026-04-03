import { error, type Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getMenuItems } from '$lib/server/menu-item.service';

export const load: PageServerLoad = async ({ cookies, url }) => {
	const menuItems = await getMenuItems(cookies, url);

	if (url.hostname.endsWith('.sg')) {
		throw error(404, 'Menu is not available for Singapore');
	}

	return {
		menuItems
	};
};

export const actions: Actions = {};
