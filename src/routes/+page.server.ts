import type { PageServerLoad } from './$types';
import { listItems } from '#lib/server/items';
import { recipeSuggestions } from '#lib/server/recipes';
import { expiryStatus, daysUntil } from '#lib/util/expiry';

export const load: PageServerLoad = async () => {
	const items = listItems();
	const now = new Date();
	const expired = items.filter((i) => expiryStatus(i.expiresAt, now) === 'expired');
	const soon = items.filter((i) => expiryStatus(i.expiresAt, now) === 'soon');
	const fresh = items.filter((i) => expiryStatus(i.expiresAt, now) === 'fresh');
	const pantry = items.map((i) => i.name);
	const suggestions = recipeSuggestions(pantry).slice(0, 4);
	return { items, expired, soon, fresh, suggestions, now: now.toISOString() };
};
