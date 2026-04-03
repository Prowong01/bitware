import { getArticles } from '$lib/server/article.service';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, url }) => {
	const articles = await getArticles(cookies, url);

	return {
		articles
	};
};
