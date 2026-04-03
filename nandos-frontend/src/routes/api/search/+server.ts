import { CountryCode } from '$lib/types/enum';
import type { SearchResultModel } from '$lib/types/ui.model';
import { createApiClientForAPI } from '$lib/hooks/axios';
import type { SingaporeMenuLink } from '$lib/types/sg-menu-link';
import type { Term } from '$lib/types/terms';
import type { Article } from '$lib/types/article';
import type { RequestHandler } from '@sveltejs/kit';
// import { getAllProducts } from '$lib/data/peri-peri-products';
import { getAllRecipes } from '$lib/data/recipes';
// import * as m from '$lib/paraglide/messages';

export const GET: RequestHandler = async ({ url }) => {
	const countryCode = url.searchParams.get('country') === 'SG' ? CountryCode.SG : CountryCode.MY;
	const searchParams = url.searchParams.get('query') || '';
	const lang = url.searchParams.get('lang') || 'en';

	const apiClient = createApiClientForAPI(countryCode, lang);

	const allResults: SearchResultModel[] = [
		{ title: 'Home', url: '/' },
		{ title: 'Our Brand Story', url: '/our-brand-story' },
		{ title: 'Gold Standard Chicken', url: '/gold-standard-chicken' },
		{ title: 'Our Purpose', url: '/our-purpose' },
		{ title: 'Extra Hot News', url: '/extra-hot-news' },
		{ title: 'Rewards', url: '/rewards' },
		{ title: 'All Restaurants', url: '/restaurants' },
		{ title: 'Map', url: '/map' },
		{ title: 'Careers', url: '/careers' },
		{ title: 'Halal Policy', url: '/halal-policy' },
		{ title: 'PERi-PERi Home', url: '/peri-peri' },
		{ title: 'Recipes', url: '/recipes' },
		{ title: 'Contact Us', url: '/contact-us' },
		{ title: 'FAQ', url: '/faqs' },
		{ title: 'Personal Data Protection Policy', url: '/personal-data-protection-policy' },
		{ title: 'Anti-Corruption Policy', url: '/anti-corruption-policy' },
		{ title: 'Whistleblowing Policy', url: '/whistleblowing-policy' },
		{ title: 'Terms and Conditions', url: '/terms-and-conditions' }
	];

	// Add country-specific menu links
	if (countryCode === CountryCode.MY) {
		allResults.push({ title: 'Menu', url: '/menu' }, { title: 'E-Invoice', url: '/e-invoice' });
	} else {
		const sgMenus = await apiClient.get('/api/singapore-menu-urls', {
			params: {
				sort: 'displayOrder:asc',
				populate: '*'
			}
		});

		allResults.push(
			sgMenus.data?.data.map((res: SingaporeMenuLink) => {
				return {
					title: res.label,
					url: `${process.env.STRAPI_URL_FRONTEND_SG}${res.file}`
				};
			})
		);
	}

	// Add news articles to search results
	const articlesResponse = await apiClient.get('/api/news-articles', {
		params: {
			populate: 'imageUrl',
			sort: 'publishedAt:desc'
		}
	});
	const articles = articlesResponse.data?.data.map((article: Article) => {
		return {
			title: article.title,
			url: `/news-articles/${article.documentId}`
		};
	});
	allResults.push(...articles);

	// Add Terms
	const termsResponse = await apiClient.get('/api/terms', {
		params: {
			populate: '*',
			sort: 'publishedAt:desc'
		}
	});
	const terms = termsResponse.data?.data.map((term: Term) => {
		return {
			title: term.title,
			url: `/terms-and-conditions/${term.documentId}`
		};
	});
	allResults.push(...terms);

	// Add Peri-Peri Products to search results
	// const products = getAllProducts().map((product) => {
	// 	return {
	// 		title: product.nameKey,
	// 		url: `/peri-peri/peri-peri/${product.slug}`
	// 	};
	// });
	// allResults.push(...products);

	// Add Recipes to search results
	const recipes = getAllRecipes().map((recipe) => {
		const highlight = recipe.titleHighlight();
		const hand = recipe.titleHand();
		let title = '';

		if (highlight !== '-') {
			title += highlight + ' ';
		}

		title += hand;

		return {
			title: title,
			url: `/recipes/${recipe.slug}`
		};
	});
	allResults.push(...recipes);

	const filteredResults = allResults.filter((result) =>
		result.title.toLowerCase().includes(searchParams.toLowerCase())
	);

	return new Response(JSON.stringify(filteredResults), {
		status: 200,
		headers: {
			'Content-Type': 'application/json'
		}
	});
};
