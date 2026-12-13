import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import {
	listItems,
	createItem,
	deleteItem,
	markOutcome,
	listCategories,
	type ItemOutcome
} from '#lib/server/items';
import { parseId, parseItemForm } from '#lib/server/forms';
import { guessCategory } from '#lib/util/categories';
import { computeWasteStats } from '#lib/util/recipes';

const OUTCOMES: ReadonlySet<string> = new Set<ItemOutcome>(['active', 'used', 'wasted']);

export const load: PageServerLoad = async () => {
	const items = listItems(true);
	const categories = listCategories();
	return {
		items,
		categories,
		waste: computeWasteStats(items)
	};
};

export const actions: Actions = {
	add: async ({ request }) => {
		const data = await request.formData();
		const categories = listCategories();
		const parsed = parseItemForm(data, new Set(categories.map((c) => c.id)));
		if (!parsed.ok) return fail(400, { message: parsed.message });
		// Nothing picked: file it under the likely category rather than none at all.
		let { categoryId } = parsed.value;
		if (categoryId === null) {
			const guess = guessCategory(parsed.value.name);
			categoryId = categories.find((c) => c.name === guess)?.id ?? null;
		}
		createItem({ ...parsed.value, categoryId, purchasedAt: new Date() });
		return { success: true };
	},
	delete: async ({ request }) => {
		const data = await request.formData();
		const id = parseId(data.get('id'));
		if (id === null) return fail(400, { message: 'Unknown item.' });
		deleteItem(id);
		return { success: true };
	},
	outcome: async ({ request }) => {
		const data = await request.formData();
		const id = parseId(data.get('id'));
		const outcome = String(data.get('outcome') ?? 'active');
		if (id === null || !OUTCOMES.has(outcome)) {
			return fail(400, { message: 'Invalid item outcome.' });
		}
		markOutcome(id, outcome as ItemOutcome);
		return { success: true };
	}
};
