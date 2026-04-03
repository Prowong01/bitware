import { getTerms } from '$lib/server/terms.service';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, url }) => {
	const terms = await getTerms(cookies, url);
	return {
		terms
	};
};
