import { seedCategories } from '#lib/server/items';
import { seedRecipes } from '#lib/server/recipes';

let seeded = false;

export const handle = async ({ event, resolve }: { event: any; resolve: any }) => {
	if (!seeded) {
		try {
			seedCategories();
			seedRecipes();
			seeded = true;
		} catch (e) {
			console.error('seed failed', e);
		}
	}
	return resolve(event);
};
