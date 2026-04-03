/* eslint-disable @typescript-eslint/no-explicit-any */
import type { LayoutServerLoad } from './$types';
import dotenv from 'dotenv';
import { createApiClientForServer } from '$lib/hooks/axios';
import { CountryCode, Language } from '$lib/types/enum';
import type { SingaporeMenuLink } from '$lib/types/sg-menu-link';

dotenv.config();

export const load: LayoutServerLoad = async ({ url, cookies }) => {
	// Set default language cookie if not present
	const language = cookies.get('i18n-lang') || Language.EN;

	if (!language) {
		cookies.set('i18n-lang', Language.EN, {
			path: '/',
			httpOnly: false,
			sameSite: 'lax',
			maxAge: 60 * 60 * 24 * 30 // 30 days
		});
	}

	// Fetch banner texts from Strapi
	const apiClient = createApiClientForServer(cookies, url);
	const bannerTextRes = await apiClient.get(`${process.env.STRAPI_URL_BACKEND}/api/banner-texts`);
	const bannerTexts: string[] = bannerTextRes.data?.data.map((res: any) => {
		return res.text;
	});
	let singaporeMenuLink: SingaporeMenuLink[] = [];

	// Determine current country
	let countryCode = CountryCode.MY;

	if (url.hostname.endsWith('.sg')) {
		countryCode = CountryCode.SG;
	}

	if (countryCode === CountryCode.SG) {
		const response = await apiClient.get(
			`${process.env.STRAPI_URL_BACKEND}/api/singapore-menu-urls`,
			{
				params: {
					sort: 'displayOrder:asc',
					populate: '*'
				}
			}
		);

		singaporeMenuLink = response.data?.data.map((res: any) => {
			return {
				id: res.id,
				label: res.label,
				file: `${process.env.STRAPI_URL_FRONTEND_SG}${res.file.url}`,
				displayOrder: res.displayOrder
			};
		});
	}

	return {
		bannerTexts: bannerTexts,
		language: language,
		countryCode: countryCode,
		singaporeMenuLink: singaporeMenuLink
	};
};
