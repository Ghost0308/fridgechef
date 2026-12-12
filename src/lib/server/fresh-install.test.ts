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

	it('updates, resolves and deletes items', () => {
		const now = new Date();
		const milk = items.createItem({
			name: 'Milk',
			categoryId: items.listCategories()[0]?.id ?? null,
			quantity: 1,
			unit: 'l',
			purchasedAt: now,
			expiresAt: now,
			notes: 'top shelf'
		});

		const updated = items.updateItem(milk.id, { quantity: 2, unit: 'bottle', notes: 'door' });
		expect(updated).toMatchObject({ quantity: 2, unit: 'bottle', notes: 'door', name: 'Milk' });

		items.markUsed(milk.id, true);
		expect(items.getItem(milk.id)).toMatchObject({ used: true, outcome: 'used' });
		expect(items.getItem(milk.id)?.resolvedAt).toBeInstanceOf(Date);
		expect(items.listItems(true).map((i) => i.id)).toContain(milk.id);

		items.markUsed(milk.id, false);
		expect(items.getItem(milk.id)).toMatchObject({ used: false, outcome: 'active', resolvedAt: null });

		items.deleteItem(milk.id);
		expect(items.getItem(milk.id)).toBeUndefined();
	});

	it('marks the ingredients of a cooked recipe as used', () => {
		const now = new Date();
		const later = new Date(now.getTime() + 86_400_000);
		const rice = items.createItem({ name: 'Rice', quantity: 1, unit: 'kg', purchasedAt: now, expiresAt: later });
		const onion = items.createItem({ name: 'Onions', quantity: 3, unit: 'pc', purchasedAt: now, expiresAt: later });

		// "onion" and "Onions" are the same ingredient once normalised.
		expect(items.markItemsUsedByNames(['rice', 'onion', 'saffron'])).toBe(2);
		expect(items.getItem(rice.id)?.outcome).toBe('used');
		expect(items.getItem(onion.id)?.outcome).toBe('used');
	});

	it('looks up recipes and ranks suggestions by match', () => {
		const [first] = recipes.listRecipes();
		const found = recipes.getRecipe(first.id);
		expect(found?.recipe.title).toBe(first.title);
		expect(found?.ingredients.length).toBeGreaterThan(0);
		expect(recipes.getRecipe(999_999)).toBeNull();

		const pantry = found?.ingredients.map((i) => i.name) ?? [];
		const [best] = recipes.recipeSuggestions(pantry);
		expect(best.matchPercent).toBe(100);
		expect(best.missing).toEqual([]);
	});
});
