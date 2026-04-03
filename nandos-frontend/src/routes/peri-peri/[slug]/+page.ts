import { error } from '@sveltejs/kit';
import { getProductBySlug } from '$lib/data/peri-peri-products';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const product = getProductBySlug(params.slug);

	if (!product) {
		throw error(404, 'Product not found');
	}

	return {
		product
	};
};
