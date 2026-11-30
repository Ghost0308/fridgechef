import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { getRecipe } from '#lib/server/recipes';

export const load: PageServerLoad = async ({ params }) => {
	const id = Number(params.id);
	const detail = getRecipe(id);
	if (!detail) throw error(404, 'Recipe not found');
	return detail;
};
