import { redirect, type Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getHomepageCarousel } from '$lib/server/carousel.service';

export const load: PageServerLoad = async ({ cookies, url }) => {
	const carouselSlides = await getHomepageCarousel(cookies, url);
	return { carouselSlides };
};

export const actions: Actions = {
	setLanguage: async ({ cookies, request, url }) => {
		const data = await request.formData();
		const lang = data.get('language') as string;
		const referrer = data.get('referrer') as string | null;

		cookies.set('i18n-lang', lang, {
			path: '/',
			httpOnly: false,
			sameSite: 'lax',
			maxAge: 60 * 60 * 24 * 30 // 30 days
		});

		// Redirect back to referrer or current page
		const redirectUrl = referrer || url.pathname;
		throw redirect(303, redirectUrl);
	}
};
