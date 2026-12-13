// A best guess at an item's category from its name, so the food-group view is
// useful even when nobody picks one. Words are matched whole, case-insensitive.

const WORDS: Record<string, readonly string[]> = {
	Produce: [
		'apple', 'avocado', 'banana', 'basil', 'beans', 'berries', 'broccoli', 'cabbage', 'capsicum',
		'carrot', 'cauliflower', 'celery', 'chilli', 'chili', 'coriander', 'cucumber', 'garlic', 'ginger',
		'grapes', 'herbs', 'kale', 'lemon', 'lettuce', 'lime', 'mango', 'mint', 'mushroom', 'mushrooms',
		'onion', 'onions', 'orange', 'parsley', 'pear', 'peas', 'pepper', 'peppers', 'potato', 'potatoes',
		'salad', 'spinach', 'strawberries', 'tomato', 'tomatoes', 'zucchini', 'fruit', 'veg', 'vegetables'
	],
	'Dairy & eggs': [
		'butter', 'cheddar', 'cheese', 'cream', 'curd', 'egg', 'eggs', 'feta', 'ghee', 'milk', 'mozzarella',
		'paneer', 'parmesan', 'yogurt', 'yoghurt'
	],
	'Meat & fish': [
		'bacon', 'beef', 'chicken', 'fish', 'ham', 'lamb', 'mince', 'mutton', 'pork', 'prawns', 'salmon',
		'sausage', 'sausages', 'shrimp', 'thighs', 'tuna', 'turkey'
	],
	'Grains & pasta': ['bread', 'couscous', 'noodles', 'oats', 'pasta', 'quinoa', 'rice', 'roti', 'tortillas', 'wraps'],
	Pantry: ['flour', 'honey', 'jam', 'ketchup', 'mayo', 'mayonnaise', 'oil', 'salsa', 'sauce', 'sugar', 'vinegar'],
	Beverages: ['beer', 'coffee', 'cola', 'juice', 'kombucha', 'lemonade', 'soda', 'tea', 'water', 'wine'],
	Frozen: ['frozen', 'ice', 'icecream']
};

const LOOKUP = new Map<string, string>();
for (const [category, words] of Object.entries(WORDS)) {
	for (const word of words) LOOKUP.set(word, category);
}

/** The category name an item probably belongs to, or null if nothing matches. */
export function guessCategory(itemName: string): string | null {
	const words: string[] = itemName.toLowerCase().match(/[a-z]+/g) ?? [];
	// "Frozen peas" is frozen, so a word that names the storage wins over the food.
	if (words.includes('frozen')) return 'Frozen';
	// The last word is usually the food itself ("orange juice", "chicken thighs").
	for (const word of [...words].reverse()) {
		const category = LOOKUP.get(word);
		if (category) return category;
	}
	return null;
}
