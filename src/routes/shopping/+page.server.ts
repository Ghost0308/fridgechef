import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { parseShoppingNames } from '#lib/server/forms';
import { createItem, listItems } from '#lib/server/items';
import { recipeSuggestions } from '#lib/server/recipes';

export const load: PageServerLoad = async () => {
	const items = listItems();
	const suggestions = recipeSuggestions(items.map((i) => i.name));
	const missingSet = new Set<string>();
	for (const s of suggestions.slice(0, 6)) {
		for (const m of s.missing) missingSet.add(m);
	}
	const missing = [...missingSet].sort();
	return { missing, suggestions: suggestions.slice(0, 3) };
};

export const actions: Actions = {
	addToFridge: async ({ request }) => {
		const data = await request.formData();
		const parsed = parseShoppingNames(data);
		if (!parsed.ok) return fail(400, { message: parsed.message });
		const names = parsed.value;
		const now = new Date();
		const defaultExpiry = new Date(now.getTime() + 7 * 86400000);
		for (const name of names) {
			createItem({
				name,
				quantity: 1,
				unit: 'pc',
				purchasedAt: now,
				expiresAt: defaultExpiry,
				notes: 'Added from shopping list'
			});
		}
		return { addedCount: names.length };
	}
};
