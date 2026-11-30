import type { PageServerLoad } from './$types';
import { listItems } from '#lib/server/items';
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
