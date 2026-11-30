import type { PageServerLoad } from './$types';
import { listRecipes, recipeSuggestions, getRecipe } from '#lib/server/recipes';
import { listItems } from '#lib/server/items';

export const load: PageServerLoad = async () => {
	const items = listItems();
	const pantry = items.map((i) => i.name);
	const suggestions = recipeSuggestions(pantry);
	const all = listRecipes().map((r) => ({
		recipe: r,
		ingredients: getRecipe(r.id)?.ingredients ?? []
	}));
	return { suggestions, all };
};
