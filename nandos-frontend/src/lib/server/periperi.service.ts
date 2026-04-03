import { createApiClientForServer } from '$lib/hooks/axios';
import { CountryCode } from '$lib/types/enum';
import type { StrapiResponse } from '$lib/types/strapi';
import type { Cookies } from '@sveltejs/kit';

// Strapi GSC View type
interface StrapiPeriPeriDiscountView {
	id: number;
	isOn: boolean;
	country: 'MY' | 'SG';
}

export interface PeriPeriDiscountSettings {
	isOn: boolean;
}

// Transform Strapi GSC View to frontend model
function transformPeriPeriDiscountView(
	periperiDiscountView: StrapiPeriPeriDiscountView
): PeriPeriDiscountSettings {
	return {
		isOn: periperiDiscountView.isOn
	};
}

// Fetch GSC settings for current country
export async function getPeriPeriDiscountSettings(
	cookies: Cookies,
	url: URL
): Promise<PeriPeriDiscountSettings | null> {
	const apiClient = createApiClientForServer(cookies, url);
	const countryCode = url.hostname.endsWith('.sg') ? CountryCode.SG : CountryCode.MY;

	const params = {
		'filters[country][$eq]': countryCode
	};

	try {
		const response = await apiClient.get<StrapiResponse<StrapiPeriPeriDiscountView[]>>(
			'/api/peri-peri-discount-views',
			{ params }
		);

		// Return first matching record or null
		if (response.data.data && response.data.data.length > 0) {
			return transformPeriPeriDiscountView(response.data.data[0]);
		}

		return null;
	} catch (error) {
		console.error('Error fetching Peri-Peri Discount settings:', error);
		return null;
	}
}
