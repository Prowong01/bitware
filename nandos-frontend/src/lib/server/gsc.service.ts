import { createApiClientForServer } from '$lib/hooks/axios';
import { CountryCode } from '$lib/types/enum';
import type { StrapiResponse } from '$lib/types/strapi';
import type { Cookies } from '@sveltejs/kit';

// Strapi GSC View type
interface StrapiGscView {
	id: number;
	isIGC: boolean;
	country: 'MY' | 'SG';
}

// Frontend GSC Settings type
export interface GscSettings {
	isIGC: boolean;
}

// Transform Strapi GSC View to frontend model
function transformGscView(strapiGscView: StrapiGscView): GscSettings {
	return {
		isIGC: strapiGscView.isIGC
	};
}

// Fetch GSC settings for current country
export async function getGscSettings(cookies: Cookies, url: URL): Promise<GscSettings | null> {
	const apiClient = createApiClientForServer(cookies, url);
	const countryCode = url.hostname.endsWith('.sg') ? CountryCode.SG : CountryCode.MY;

	const params = {
		'filters[country][$eq]': countryCode
	};

	try {
		const response = await apiClient.get<StrapiResponse<StrapiGscView[]>>(
			'/api/gold-standard-chicken-views',
			{ params }
		);

		// Return first matching record or null
		if (response.data.data && response.data.data.length > 0) {
			return transformGscView(response.data.data[0]);
		}

		return null;
	} catch (error) {
		console.error('Error fetching GSC settings:', error);
		return null;
	}
}
