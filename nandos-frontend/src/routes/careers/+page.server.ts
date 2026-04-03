import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent }) => {
	const { countryCode } = await parent();
	return {
		countryCode
	};
};
