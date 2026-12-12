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
		const categoryIds = new Set(listCategories().map((c) => c.id));
		const parsed = parseItemForm(data, categoryIds);
		if (!parsed.ok) return fail(400, { message: parsed.message });
		createItem({ ...parsed.value, purchasedAt: new Date() });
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
