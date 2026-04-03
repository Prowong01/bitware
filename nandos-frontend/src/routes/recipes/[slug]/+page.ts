import { error } from '@sveltejs/kit';
import { getRecipeBySlug, getRecipesByCategory } from '$lib/data/recipes';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const recipe = getRecipeBySlug(params.slug);

	if (!recipe) {
		throw error(404, 'Recipe not found');
	}

	// Get related recipes from same category (exclude current recipe)
	const primaryCategory = recipe.categories[0];
	const relatedRecipes = getRecipesByCategory(primaryCategory)
		.filter((r) => r.id !== recipe.id)
		.slice(0, 5); // Limit to 5 recipes

	return {
		recipe,
		relatedRecipes,
		primaryCategory
	};
};
