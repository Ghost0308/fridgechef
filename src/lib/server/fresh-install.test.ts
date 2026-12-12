import { beforeAll, describe, expect, it } from 'vitest';

// The whole app on a brand-new database: the path a fresh clone takes. Before the
// schema bootstrap existed, the first query here failed with "no such table".
let items: typeof import('./items');
let recipes: typeof import('./recipes');

beforeAll(async () => {
	process.env.FRIDGECHEF_DB_PATH = ':memory:';
	items = await import('./items');
	recipes = await import('./recipes');
});

describe('a fresh install', () => {
	it('seeds categories and recipes', () => {
		items.seedCategories();
		recipes.seedRecipes();
		expect(items.listCategories().length).toBeGreaterThan(0);
		expect(recipes.listRecipes().length).toBeGreaterThan(0);
	});

	it('seeding again adds nothing', () => {
		const before = [items.listCategories().length, recipes.listRecipes().length];
		items.seedCategories();
		recipes.seedRecipes();
		expect([items.listCategories().length, recipes.listRecipes().length]).toEqual(before);
	});

	it('stores items and suggests recipes from them', () => {
		const now = new Date();
		const created = items.createItem({
			name: 'Eggs',
			quantity: 6,
			unit: 'pc',
			purchasedAt: now,
			expiresAt: new Date(now.getTime() + 3 * 86_400_000)
		});
		expect(items.getItem(created.id)?.name).toBe('Eggs');
		expect(items.listItems().map((i) => i.name)).toContain('Eggs');

		items.markOutcome(created.id, 'wasted');
		expect(items.listItems().map((i) => i.name)).not.toContain('Eggs');
		expect(items.getItem(created.id)?.outcome).toBe('wasted');

		const suggestions = recipes.recipeSuggestions(['eggs']);
		expect(Array.isArray(suggestions)).toBe(true);
	});
});
