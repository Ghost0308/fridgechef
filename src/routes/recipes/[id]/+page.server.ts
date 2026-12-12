import type { Actions, PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { listItems, markItemsUsedByNames } from '#lib/server/items';
import { getRecipe } from '#lib/server/recipes';
import { normalizeIngredient } from '#lib/util/recipes';

export const load: PageServerLoad = async ({ params }) => {
	const id = Number(params.id);
	const detail = getRecipe(id);
	if (!detail) throw error(404, 'Recipe not found');

	const pantry = listItems(false);
	const pantrySet = new Set(pantry.map((item) => normalizeIngredient(item.name)));
	const ingredients = detail.ingredients.map((ing) => ({
		...ing,
		inFridge: pantrySet.has(normalizeIngredient(ing.name))
	}));

	return {
		recipe: detail.recipe,
		ingredients
	};
};

export const actions: Actions = {
	cooked: async ({ params }) => {
		const id = Number(params.id);
		const detail = getRecipe(id);
		if (!detail) throw error(404, 'Recipe not found');
		const count = markItemsUsedByNames(detail.ingredients.map((i) => i.name));
		return { cooked: true, markedCount: count };
	}
};
