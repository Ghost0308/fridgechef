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
import { computeWasteStats } from '#lib/util/recipes';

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
		const name = String(data.get('name') ?? '').trim();
		const quantity = Number(data.get('quantity') ?? 1);
		const unit = String(data.get('unit') ?? 'pc').trim() || 'pc';
		const categoryId = data.get('categoryId') ? Number(data.get('categoryId')) : null;
		const expiresAt = new Date(String(data.get('expiresAt') ?? ''));
		const notes = String(data.get('notes') ?? '').trim();
		if (!name || isNaN(expiresAt.getTime())) {
			return fail(400, { message: 'Name and a valid expiry date are required.' });
		}
		createItem({
			name,
			categoryId,
			quantity: isNaN(quantity) || quantity <= 0 ? 1 : quantity,
			unit,
			purchasedAt: new Date(),
			expiresAt,
			notes
		});
		return { success: true };
	},
	delete: async ({ request }) => {
		const data = await request.formData();
		const id = Number(data.get('id'));
		if (!isNaN(id)) deleteItem(id);
		return { success: true };
	},
	outcome: async ({ request }) => {
		const data = await request.formData();
		const id = Number(data.get('id'));
		const outcome = String(data.get('outcome') ?? 'active') as ItemOutcome;
		if (!isNaN(id) && (outcome === 'active' || outcome === 'used' || outcome === 'wasted')) {
			markOutcome(id, outcome);
		}
		return { success: true };
	}
};
