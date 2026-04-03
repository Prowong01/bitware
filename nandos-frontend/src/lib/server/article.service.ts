import { createApiClientForServer } from '$lib/hooks/axios';
import type { Article, StrapiArticle } from '$lib/types/article';
import { CountryCode } from '$lib/types/enum';
import type { StrapiResponse } from '$lib/types/strapi';
import type { Cookies } from '@sveltejs/kit';

// Transform Strapi article to frontend Article model
function transformArticle(strapiArticle: StrapiArticle, countryCode: CountryCode): Article {
	return {
		id: String(strapiArticle.id),
		documentId: strapiArticle.documentId,
		title: strapiArticle.title,
		content: strapiArticle.content,
		date: strapiArticle.publishedAt || strapiArticle.createdAt,
		image: strapiArticle.imageUrl?.url
			? `${countryCode === CountryCode.MY ? process.env.STRAPI_URL_FRONTEND_MY : process.env.STRAPI_URL_FRONTEND_SG}${strapiArticle.imageUrl.url}`
			: undefined
	};
}

// Fetch all articles
export async function getArticles(cookies: Cookies, url: URL): Promise<Article[]> {
	const apiClient = createApiClientForServer(cookies, url);
	const countryCode = url.hostname.endsWith('.sg') ? CountryCode.SG : CountryCode.MY;

	try {
		const response = await apiClient.get<StrapiResponse<StrapiArticle[]>>('/api/news-articles', {
			params: {
				populate: 'imageUrl',
				sort: 'publishedAt:desc'
			}
		});

		return response.data.data.map((article) => transformArticle(article, countryCode));
	} catch (error) {
		console.error('Error fetching articles:', error);
		return [];
	}
}

// Fetch single article by document id
export async function getArticleById(
	cookies: Cookies,
	url: URL,
	id: string
): Promise<Article | null> {
	console.log('Fetching article with id:', id);
	const apiClient = createApiClientForServer(cookies, url);
	const countryCode = url.hostname.endsWith('.sg') ? CountryCode.SG : CountryCode.MY;

	try {
		const response = await apiClient.get<StrapiResponse<StrapiArticle>>(
			`/api/news-articles/${id}`,
			{
				params: {
					populate: 'imageUrl'
				}
			}
		);

		if (!response.data.data) {
			return null;
		}

		return transformArticle(response.data.data, countryCode);
	} catch (error) {
		console.error('Error fetching article by id:', error);
		return null;
	}
}

// Search articles by query
export async function searchArticles(
	cookies: Cookies,
	url: URL,
	query: string
): Promise<Article[]> {
	const apiClient = createApiClientForServer(cookies, url);
	const countryCode = url.hostname.endsWith('.sg') ? CountryCode.SG : CountryCode.MY;

	try {
		const response = await apiClient.get<StrapiResponse<StrapiArticle[]>>('/api/news-articles', {
			params: {
				populate: 'imageUrl',
				sort: 'publishedAt:desc',
				'filters[$or][0][title][$containsi]': query,
				'filters[$or][1][content][$containsi]': query
			}
		});

		return response.data.data.map((article) => transformArticle(article, countryCode));
	} catch (error) {
		console.error('Error searching articles:', error);
		return [];
	}
}
