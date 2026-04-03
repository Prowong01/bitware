import { getTermById } from '$lib/server/terms.service';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, url, params }) => {
	const term = await getTermById(cookies, url, params.id);

	if (!term) {
		throw error(404, 'Term not found');
	}

	return {
		term
	};
};
