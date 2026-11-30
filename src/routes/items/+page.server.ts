import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { listItems, createItem, deleteItem, markUsed, listCategories } from '#lib/server/items';

export const load: PageServerLoad = async () => {
	return {
		items: listItems(true),
		categories: listCategories()
	};
};

export const actions: Actions = {
	add: async ({ request }) => {
		const data = await request.formData();
		const name = String(data.get('name') ?? '').trim();
		const quantity = Number(data.get('quantity') ?? 1);
		const unit = String(data.get('unit') ?? 'pc').trim();
		const categoryId = data.get('categoryId') ? Number(data.get('categoryId')) : null;
		const expiresAt = new Date(String(data.get('expiresAt') ?? ''));
		const notes = String(data.get('notes') ?? '').trim();
		if (!name || isNaN(expiresAt.getTime())) {
			return fail(400, { message: 'Name and a valid expiry date are required.' });
		}
		createItem({
			name,
			categoryId,
			quantity: isNaN(quantity) ? 1 : quantity,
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
	toggle: async ({ request }) => {
		const data = await request.formData();
		const id = Number(data.get('id'));
		const used = data.get('used') === 'true';
		if (!isNaN(id)) markUsed(id, !used);
		return { success: true };
	}
};
