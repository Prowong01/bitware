import { createApiClientForServer } from '$lib/hooks/axios';
import type { MenuItem, StrapiMenuItem, PriceGroup } from '$lib/types/menu-item';
import type { StrapiResponse } from '$lib/types/strapi';
import type { Cookies } from '@sveltejs/kit';

// Transform price array to price group object - uses Description as key
function transformPriceGroup(priceItems: Array<{ Price: number; Description: string }> | null): PriceGroup | null {
	if (!priceItems || priceItems.length === 0) return null;

	const priceGroup: PriceGroup = {};

	for (const item of priceItems) {
		if (!item || !item.Description || item.Price == null) continue;

		// Use the description as-is as the key
		priceGroup[item.Description] = item.Price;
	}

	return Object.keys(priceGroup).length > 0 ? priceGroup : null;
}

// Transform Strapi menu item to frontend MenuItem model
function transformMenuItem(strapiMenuItem: StrapiMenuItem): MenuItem {
	return {
		id: String(strapiMenuItem.id),
		documentId: strapiMenuItem.documentId,
		productCode: strapiMenuItem.productCode,
		productName: strapiMenuItem.productName,
		productDescription: strapiMenuItem.productDescription,
		productGroup: strapiMenuItem.productGroup,
		isNew: strapiMenuItem.isNew,
		isVegetarian: strapiMenuItem.isV,
		isM: strapiMenuItem.isM,
		isPopular: strapiMenuItem.isP,
		imageUrl: strapiMenuItem.imageUrl,
		country: strapiMenuItem.country,
		priceGroup: transformPriceGroup(strapiMenuItem.priceGroup),
		isSharing: strapiMenuItem.isSharing ?? false
	};
}

// Fetch all menu items
export async function getMenuItems(cookies: Cookies, url: URL): Promise<MenuItem[]> {
	const apiClient = createApiClientForServer(cookies, url);

	try {
		const response = await apiClient.get<StrapiResponse<StrapiMenuItem[]>>('/api/menu-items', {
			params: {
				sort: 'productGroup:asc,productName:asc',
				'pagination[pageSize]': 100
			}
		});

		return response.data.data.map((item) => transformMenuItem(item));
	} catch (error) {
		console.error('Error fetching menu items:', error);
		return [];
	}
}