import { createApiClientForServer } from '$lib/hooks/axios';
import type { Term, StrapiTerm } from '$lib/types/terms';
import type { StrapiResponse } from '$lib/types/strapi';
import type { Cookies } from '@sveltejs/kit';

// Transform Strapi term to frontend Term model
function transformTerm(strapiTerm: StrapiTerm): Term {
	return {
		id: String(strapiTerm.id),
		documentId: strapiTerm.documentId,
		title: strapiTerm.title,
		content: strapiTerm.content,
		date: strapiTerm.publishedAt || strapiTerm.createdAt
	};
}

// Fetch all terms
export async function getTerms(cookies: Cookies, url: URL): Promise<Term[]> {
	const apiClient = createApiClientForServer(cookies, url);

	try {
		const response = await apiClient.get<StrapiResponse<StrapiTerm[]>>('/api/terms', {
			params: {
				sort: 'publishedAt:desc'
			}
		});

		return response.data.data.map((term) => transformTerm(term));
	} catch (error) {
		console.error('Error fetching terms:', error);
		return [];
	}
}

// Fetch single term by document id
export async function getTermById(cookies: Cookies, url: URL, id: string): Promise<Term | null> {
	const apiClient = createApiClientForServer(cookies, url);

	try {
		const response = await apiClient.get<StrapiResponse<StrapiTerm>>(`/api/terms/${id}`);

		if (!response.data.data) {
			return null;
		}

		return transformTerm(response.data.data);
	} catch (error) {
		console.error('Error fetching term by id:', error);
		return null;
	}
}
