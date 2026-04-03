import { getArticleById } from '$lib/server/article.service';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, url, params }) => {
	const article = await getArticleById(cookies, url, params.id);

	if (!article) {
		throw error(404, 'Article not found');
	}

	return {
		article
	};
};
