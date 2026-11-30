import { eq } from 'drizzle-orm';
import { db } from './db';
import { recipes, recipeIngredients } from './schema';

export type RecipeMatch = {
	recipe: typeof recipes.$inferSelect;
	ingredients: (typeof recipeIngredients.$inferSelect)[];
	have: string[];
	missing: string[];
	matchPercent: number;
};

export function listRecipes() {
	return db.select().from(recipes).all();
}

export function getRecipe(id: number) {
	const recipe = db.select().from(recipes).where(eq(recipes.id, id)).get();
	if (!recipe) return null;
	const ingredients = db
		.select()
		.from(recipeIngredients)
		.where(eq(recipeIngredients.recipeId, id))
		.all();
	return { recipe, ingredients };
}

function normalize(name: string): string {
	return name.toLowerCase().trim().replace(/(ies|es|s)$/, (m) => (m === 'ies' ? 'y' : ''));
}

export function recipeSuggestions(pantry: string[]): RecipeMatch[] {
	const allRecipes = listRecipes();
	const pantrySet = new Set(pantry.map(normalize));

	return allRecipes
		.map((recipe) => {
			const ingredients = db
				.select()
				.from(recipeIngredients)
				.where(eq(recipeIngredients.recipeId, recipe.id))
				.all();
			const required = ingredients.filter((i) => !i.optional);
			const have: string[] = [];
			const missing: string[] = [];
			for (const ing of ingredients) {
				if (pantrySet.has(normalize(ing.name))) have.push(ing.name);
				else if (!ing.optional) missing.push(ing.name);
			}
			const matchPercent =
				required.length === 0
					? 100
					: Math.round(((required.length - missing.length) / required.length) * 100);
			return { recipe, ingredients, have, missing, matchPercent };
		})
		.sort((a, b) => b.matchPercent - a.matchPercent || a.recipe.minutes - b.recipe.minutes);
}

export function seedRecipes() {
	const existing = listRecipes();
	if (existing.length > 0) return;
	const data: Array<{
		title: string;
		description: string;
		minutes: number;
		servings: number;
		tags: string;
		steps: string;
		ingredients: Array<{ name: string; optional?: boolean }>;
	}> = [
		{
			title: 'Fridge-clearing stir fry',
			description: 'A fast, flexible stir fry that eats whatever vegetables are left.',
			minutes: 20, servings: 2, tags: 'quick,vegetarian',
			steps: '1. Chop all vegetables. 2. Heat oil, fry garlic. 3. Add veg, stir 6 min. 4. Add sauce, toss. 5. Serve over rice.',
			ingredients: [
				{ name: 'rice' }, { name: 'garlic' }, { name: 'soy sauce' },
				{ name: 'carrot', optional: true }, { name: 'bell pepper', optional: true },
				{ name: 'onion', optional: true }, { name: 'broccoli', optional: true }
			]
		},
		{
			title: 'Tomato and egg scramble',
			description: 'Comforting, 10-minute, three-ingredient breakfast or dinner.',
			minutes: 10, servings: 2, tags: 'quick,breakfast',
			steps: '1. Beat eggs. 2. Fry tomato wedges until soft. 3. Add eggs, scramble gently. 4. Season with salt and a pinch of sugar.',
			ingredients: [{ name: 'egg' }, { name: 'tomato' }, { name: 'salt' }]
		},
		{
			title: 'Potato leek soup',
			description: 'Silky, warming, and it freezes beautifully.',
			minutes: 40, servings: 4, tags: 'soup,comfort',
			steps: '1. Sweat leeks in butter. 2. Add potatoes and stock. 3. Simmer 25 min. 4. Blend smooth. 5. Finish with cream.',
			ingredients: [{ name: 'potato' }, { name: 'leek' }, { name: 'butter' }, { name: 'stock' }, { name: 'cream', optional: true }]
		},
		{
			title: 'Yogurt cucumber salad',
			description: 'Cool, crunchy side dish in five minutes.',
			minutes: 5, servings: 2, tags: 'salad,quick,vegetarian',
			steps: '1. Grate cucumber, squeeze dry. 2. Mix with yogurt, garlic, dill, salt. 3. Chill 10 min.',
			ingredients: [{ name: 'yogurt' }, { name: 'cucumber' }, { name: 'garlic' }, { name: 'dill', optional: true }]
		},
		{
			title: 'Banana oat pancakes',
			description: 'Use up overripe bananas. No flour needed.',
			minutes: 15, servings: 2, tags: 'breakfast,sweet',
			steps: '1. Mash bananas. 2. Mix with oats and eggs. 3. Cook on medium pan 2 min per side.',
			ingredients: [{ name: 'banana' }, { name: 'oats' }, { name: 'egg' }]
		},
		{
			title: 'Lemon herb chicken',
			description: 'Bright, simple roasted chicken thighs.',
			minutes: 45, servings: 4, tags: 'dinner,protein',
			steps: '1. Marinate chicken with lemon, garlic, herbs, oil. 2. Roast 35 min at 200C. 3. Rest 5 min.',
			ingredients: [{ name: 'chicken' }, { name: 'lemon' }, { name: 'garlic' }, { name: 'olive oil' }, { name: 'herbs', optional: true }]
		}
	];
	for (const r of data) {
		const recipe = db.insert(recipes).values({
			title: r.title, description: r.description, minutes: r.minutes,
			servings: r.servings, tags: r.tags, steps: r.steps
		}).returning().get();
		for (const ing of r.ingredients) {
			db.insert(recipeIngredients).values({
				recipeId: recipe.id, name: ing.name, optional: ing.optional ?? false
			}).run();
		}
	}
}
