export function normalizeIngredient(name: string): string {
	return name
		.toLowerCase()
		.trim()
		.replace(/(ies|es|s)$/, (m) => (m === 'ies' ? 'y' : ''));
}

function ingredientWords(name: string): string[] {
	return (name.toLowerCase().match(/[a-z]+/g) ?? []).map(normalizeIngredient);
}

/**
 * Whether a fridge item covers a recipe ingredient: every word of the
 * ingredient appears in the item's name, so "Greek yogurt" counts as yogurt
 * and "Cherry tomatoes" as tomato.
 */
export function ingredientMatches(itemName: string, ingredient: string): boolean {
	const have = new Set(ingredientWords(itemName));
	const need = ingredientWords(ingredient);
	return need.length > 0 && need.every((word) => have.has(word));
}

export function hasIngredient(pantry: readonly string[], ingredient: string): boolean {
	return pantry.some((item) => ingredientMatches(item, ingredient));
}

/**
 * Parse stored numbered or period-delimited recipe steps into clean step strings
 * without stray leading step numbers ("1. ", "2. ").
 */
export function parseSteps(steps: string): string[] {
	const raw = steps.trim();
	if (!raw) return [];

	// Split before numbered markers like "1. ", "2. " when present, otherwise split on sentence boundaries.
	const hasNumbers = /(?:^|\s)\d+\.\s+/.test(raw);
	const parts = hasNumbers
		? raw.split(/(?:^|\s)\d+\.\s+/)
		: raw.split(/\.\s+/);

	return parts
		.map((part) => part.trim().replace(/\.+$/, ''))
		.filter((part) => part.length > 0)
		.map((part) => `${part}.`);
}

export type WasteStats = {
	usedCount: number;
	wastedCount: number;
	activeCount: number;
	savedPercent: number;
};

export function computeWasteStats(
	rows: Array<{ used?: boolean; outcome?: string | null }>
): WasteStats {
	let usedCount = 0;
	let wastedCount = 0;
	let activeCount = 0;

	for (const row of rows) {
		const outcome = row.outcome ?? (row.used ? 'used' : 'active');
		if (outcome === 'wasted') wastedCount += 1;
		else if (outcome === 'used') usedCount += 1;
		else activeCount += 1;
	}

	const resolved = usedCount + wastedCount;
	const savedPercent = resolved === 0 ? 100 : Math.round((usedCount / resolved) * 100);
	return { usedCount, wastedCount, activeCount, savedPercent };
}

export type CategoryBucket = {
	label: string;
	count: number;
	percent: number;
};

export function summarizeFoodGroups(
	activeItems: Array<{ categoryName?: string | null }>
): CategoryBucket[] {
	const counts = new Map<string, number>();
	for (const item of activeItems) {
		const label = item.categoryName?.trim() || 'Uncategorized';
		counts.set(label, (counts.get(label) ?? 0) + 1);
	}
	const total = activeItems.length || 1;
	return Array.from(counts.entries())
		.map(([label, count]) => ({
			label,
			count,
			percent: Math.round((count / total) * 100)
		}))
		.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
