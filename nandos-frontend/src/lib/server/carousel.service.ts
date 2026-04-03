import { createApiClientForServer } from '$lib/hooks/axios';
import type { CarouselSlide, StrapiHomepageCarousel } from '$lib/types/carousel';
import { CountryCode } from '$lib/types/enum';
import type { StrapiResponse } from '$lib/types/strapi';
import type { Cookies } from '@sveltejs/kit';

// Transform Strapi carousel to frontend CarouselSlide model
function transformCarouselSlide(
	strapiCarousel: StrapiHomepageCarousel,
	countryCode: CountryCode
): CarouselSlide {
	const baseUrl =
		countryCode === CountryCode.MY
			? process.env.STRAPI_URL_FRONTEND_MY
			: process.env.STRAPI_URL_FRONTEND_SG;

	const desktopImageUrl = strapiCarousel.desktopMedia?.url
		? `${baseUrl}${strapiCarousel.desktopMedia.url}`
		: '';
	const mobileImageUrl = strapiCarousel.mobileMedia?.url
		? `${baseUrl}${strapiCarousel.mobileMedia.url}`
		: '';

	return {
		id: String(strapiCarousel.id),
		desktopMedia: desktopImageUrl,
		mobileMedia: mobileImageUrl,
		buttonText: strapiCarousel.buttonText,
		buttonLink: strapiCarousel.buttonLink,
		isAutoColor: strapiCarousel.isAutoColor,
		buttonColor: strapiCarousel.buttonColor,
		buttonTextColor: strapiCarousel.buttonTextColor
	};
}

// Fetch homepage carousel slides
export async function getHomepageCarousel(cookies: Cookies, url: URL): Promise<CarouselSlide[]> {
	const apiClient = createApiClientForServer(cookies, url);
	const countryCode = url.hostname.endsWith('.sg') ? CountryCode.SG : CountryCode.MY;

	const params = {
		'populate[0]': 'desktopMedia',
		'populate[1]': 'mobileMedia',
		sort: 'sortOrder:asc',
		'filters[country][$eq]': countryCode
	};

	try {
		const response = await apiClient.get<StrapiResponse<StrapiHomepageCarousel[]>>(
			'/api/homepage-carousels',
			{ params }
		);

		return response.data.data.map((carousel) => transformCarouselSlide(carousel, countryCode));
	} catch (error: any) {
		return [];
	}
}
