// Parsing for the form actions. FridgeChef has one user, but a stray or hand-made
// request still shouldn't be able to store huge strings or hit a foreign key error.

export const LIMITS = {
	name: 80,
	unit: 20,
	notes: 500,
	quantity: 100_000,
	shoppingItems: 50
} as const;

export type ItemFields = {
	name: string;
	categoryId: number | null;
	quantity: number;
	unit: string;
	expiresAt: Date;
	notes: string;
};

export type Parsed<T> = { ok: true; value: T } | { ok: false; message: string };

function text(data: FormData, key: string): string {
	const value = data.get(key);
	return typeof value === 'string' ? value.trim() : '';
}

/** A positive whole-number id, or null for anything else. */
export function parseId(value: FormDataEntryValue | null): number | null {
	if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) return null;
	const id = Number(value);
	return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function parseItemForm(data: FormData, categoryIds: ReadonlySet<number>): Parsed<ItemFields> {
	const name = text(data, 'name');
	if (!name) return { ok: false, message: 'Name is required.' };
	if (name.length > LIMITS.name) {
		return { ok: false, message: `The name can be at most ${LIMITS.name} characters.` };
	}

	const unit = text(data, 'unit') || 'pc';
	if (unit.length > LIMITS.unit) {
		return { ok: false, message: `The unit can be at most ${LIMITS.unit} characters.` };
	}

	const notes = text(data, 'notes');
	if (notes.length > LIMITS.notes) {
		return { ok: false, message: `Notes can be at most ${LIMITS.notes} characters.` };
	}

	// A blank or nonsense quantity falls back to 1, as the form always did.
	const rawQuantity = text(data, 'quantity');
	let quantity = rawQuantity === '' ? 1 : Number(rawQuantity);
	if (!Number.isFinite(quantity) || quantity <= 0) quantity = 1;
	if (quantity > LIMITS.quantity) {
		return { ok: false, message: `Quantity can't be more than ${LIMITS.quantity}.` };
	}

	let categoryId: number | null = null;
	if (text(data, 'categoryId') !== '') {
		categoryId = parseId(data.get('categoryId'));
		if (categoryId === null || !categoryIds.has(categoryId)) {
			return { ok: false, message: 'Pick a category from the list.' };
		}
	}

	const rawExpiry = text(data, 'expiresAt');
	const expiresAt = new Date(rawExpiry);
	if (!rawExpiry || Number.isNaN(expiresAt.getTime())) {
		return { ok: false, message: 'Name and a valid expiry date are required.' };
	}

	return { ok: true, value: { name, categoryId, quantity, unit, expiresAt, notes } };
}

/** The checked shopping list entries: trimmed, de-duplicated and capped. */
export function parseShoppingNames(data: FormData): Parsed<string[]> {
	const names = [
		...new Set(
			data
				.getAll('items')
				.map((v) => (typeof v === 'string' ? v.trim() : ''))
				.filter(Boolean)
		)
	];
	if (names.length === 0) {
		return { ok: false, message: 'Select at least one checked item to add to your fridge.' };
	}
	if (names.length > LIMITS.shoppingItems) {
		return { ok: false, message: `Add at most ${LIMITS.shoppingItems} items at a time.` };
	}
	if (names.some((n) => n.length > LIMITS.name)) {
		return { ok: false, message: `Item names can be at most ${LIMITS.name} characters.` };
	}
	return { ok: true, value: names };
}
