import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { listCategories, listItems, markOutcome } from '#lib/server/items';
import { parseId } from '#lib/server/forms';
import { recipeSuggestions } from '#lib/server/recipes';
import { expiryStatus } from '#lib/util/expiry';
import { computeWasteStats, summarizeFoodGroups } from '#lib/util/recipes';

export const load: PageServerLoad = async () => {
	const items = listItems(false);
	const allItems = listItems(true);
	const categories = listCategories();
	const categoryById = new Map(categories.map((c) => [c.id, c]));

	const now = new Date();
	const expired = items.filter((i) => expiryStatus(i.expiresAt, now) === 'expired');
	const soon = items.filter((i) => expiryStatus(i.expiresAt, now) === 'soon');
	const fresh = items.filter((i) => expiryStatus(i.expiresAt, now) === 'fresh');
	const pantry = items.map((i) => i.name);
	const suggestions = recipeSuggestions(pantry).slice(0, 4);

	const waste = computeWasteStats(allItems);
	const foodGroups = summarizeFoodGroups(
		items.map((item) => ({
			categoryName: item.categoryId ? categoryById.get(item.categoryId)?.name ?? null : null
		}))
	);

	return {
		items,
		expired,
		soon,
		fresh,
		suggestions,
		waste,
		foodGroups,
		now: now.toISOString()
	};
};

export const actions: Actions = {
	resolve: async ({ request }) => {
		const data = await request.formData();
		const id = parseId(data.get('id'));
		const outcome = String(data.get('outcome') ?? '');
		if (id === null || (outcome !== 'used' && outcome !== 'wasted')) {
			return fail(400, { message: 'Invalid item outcome.' });
		}
		markOutcome(id, outcome);
		return { success: true };
	}
};
