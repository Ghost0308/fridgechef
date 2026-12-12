import { eq } from 'drizzle-orm';
import { db } from './db';
import { items, categories } from './schema';
import { normalizeIngredient } from '../util/recipes';

export type ItemOutcome = 'active' | 'used' | 'wasted';

export type ItemInput = {
	name: string;
	categoryId?: number | null;
	quantity: number;
	unit: string;
	purchasedAt: Date;
	expiresAt: Date;
	notes?: string;
};

export function listItems(includeResolved = false) {
	const rows = db.select().from(items).all();
	return includeResolved
		? rows
		: rows.filter((r) => !r.used && (r.outcome ?? 'active') === 'active');
}

export function getItem(id: number) {
	return db.select().from(items).where(eq(items.id, id)).get();
}

export function createItem(input: ItemInput) {
	return db
		.insert(items)
		.values({
			name: input.name,
			categoryId: input.categoryId ?? null,
			quantity: input.quantity,
			unit: input.unit,
			purchasedAt: input.purchasedAt,
			expiresAt: input.expiresAt,
			notes: input.notes ?? '',
			used: false,
			outcome: 'active',
			resolvedAt: null,
			createdAt: new Date()
		})
		.returning()
		.get();
}

export function updateItem(id: number, input: Partial<ItemInput & { used?: boolean }>) {
	const patch: Record<string, unknown> = {};
	if (input.name !== undefined) patch.name = input.name;
	if (input.categoryId !== undefined) patch.categoryId = input.categoryId;
	if (input.quantity !== undefined) patch.quantity = input.quantity;
	if (input.unit !== undefined) patch.unit = input.unit;
	if (input.purchasedAt !== undefined) patch.purchasedAt = input.purchasedAt;
	if (input.expiresAt !== undefined) patch.expiresAt = input.expiresAt;
	if (input.notes !== undefined) patch.notes = input.notes;
	if (input.used !== undefined) patch.used = input.used;
	db.update(items).set(patch).where(eq(items.id, id)).run();
	return getItem(id);
}

export function deleteItem(id: number) {
	db.delete(items).where(eq(items.id, id)).run();
}

export function markUsed(id: number, used: boolean) {
	markOutcome(id, used ? 'used' : 'active');
}

export function markOutcome(id: number, outcome: ItemOutcome) {
	const isResolved = outcome !== 'active';
	db.update(items)
		.set({
			used: isResolved,
			outcome,
			resolvedAt: isResolved ? new Date() : null
		})
		.where(eq(items.id, id))
		.run();
}

export function markItemsUsedByNames(ingredientNames: string[]): number {
	const targets = new Set(ingredientNames.map(normalizeIngredient));
	const active = listItems(false);
	let updated = 0;
	for (const item of active) {
		if (targets.has(normalizeIngredient(item.name))) {
			markOutcome(item.id, 'used');
			updated += 1;
		}
	}
	return updated;
}

export function listCategories() {
	return db.select().from(categories).all();
}

import { expiryStatus, daysUntil } from '../util/expiry';
export { expiryStatus, daysUntil };

export function seedCategories() {
	const existing = db.select().from(categories).all();
	if (existing.length > 0) return;
	const data = [
		{ name: 'Produce', emoji: '🥬', sortOrder: 1 },
		{ name: 'Dairy & eggs', emoji: '🥛', sortOrder: 2 },
		{ name: 'Meat & fish', emoji: '🥩', sortOrder: 3 },
		{ name: 'Grains & pasta', emoji: '🌾', sortOrder: 4 },
		{ name: 'Pantry', emoji: '🥫', sortOrder: 5 },
		{ name: 'Beverages', emoji: '🥤', sortOrder: 6 },
		{ name: 'Frozen', emoji: '🧊', sortOrder: 7 },
		{ name: 'Other', emoji: '📦', sortOrder: 8 }
	];
	for (const c of data) db.insert(categories).values(c).run();
}
