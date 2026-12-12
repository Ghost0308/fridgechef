import { describe, expect, it } from 'vitest';
import { LIMITS, parseId, parseItemForm, parseShoppingNames } from './forms';

function form(fields: Record<string, string | string[]>): FormData {
	const data = new FormData();
	for (const [key, value] of Object.entries(fields)) {
		for (const v of Array.isArray(value) ? value : [value]) data.append(key, v);
	}
	return data;
}

const categories = new Set([1, 2]);
const valid = { name: ' Milk ', quantity: '2', unit: 'l', categoryId: '1', expiresAt: '2026-12-20', notes: 'door' };

describe('parseId', () => {
	it.each([
		['7', 7],
		[' 12 ', 12],
		['0', null],
		['-3', null],
		['1.5', null],
		['1e3', null],
		['abc', null],
		['', null],
		['99999999999999999999', null]
	])('%j gives %j', (input, expected) => {
		expect(parseId(input)).toBe(expected);
	});

	it('rejects a missing field and a file upload', () => {
		expect(parseId(null)).toBeNull();
		expect(parseId(new File(['1'], 'id.txt'))).toBeNull();
	});
});

describe('parseItemForm', () => {
	it('accepts a normal item and trims it', () => {
		const parsed = parseItemForm(form(valid), categories);
		expect(parsed).toEqual({
			ok: true,
			value: {
				name: 'Milk',
				categoryId: 1,
				quantity: 2,
				unit: 'l',
				expiresAt: new Date('2026-12-20'),
				notes: 'door'
			}
		});
	});

	it('fills in the defaults the form has always used', () => {
		const parsed = parseItemForm(form({ name: 'Eggs', expiresAt: '2026-12-20' }), categories);
		expect(parsed.ok && parsed.value).toMatchObject({ quantity: 1, unit: 'pc', categoryId: null, notes: '' });
	});

	it.each(['0', '-2', 'abc', 'Infinity'])('treats quantity %j as 1', (quantity) => {
		const parsed = parseItemForm(form({ ...valid, quantity }), categories);
		expect(parsed.ok && parsed.value.quantity).toBe(1);
	});

	// With foreign keys on, an unknown category used to surface as a 500.
	it.each(['99', 'abc', '-1'])('refuses category %j', (categoryId) => {
		expect(parseItemForm(form({ ...valid, categoryId }), categories)).toEqual({
			ok: false,
			message: 'Pick a category from the list.'
		});
	});

	it.each([
		['name', { name: '' }],
		['name', { name: 'x'.repeat(LIMITS.name + 1) }],
		['unit', { unit: 'x'.repeat(LIMITS.unit + 1) }],
		['notes', { notes: 'x'.repeat(LIMITS.notes + 1) }],
		['quantity', { quantity: String(LIMITS.quantity + 1) }],
		['expiry', { expiresAt: '' }],
		['expiry', { expiresAt: 'soon' }]
	])('refuses a bad %s', (_field, override) => {
		expect(parseItemForm(form({ ...valid, ...override }), categories).ok).toBe(false);
	});

	it('accepts values right at the limits', () => {
		const parsed = parseItemForm(
			form({
				...valid,
				name: 'x'.repeat(LIMITS.name),
				unit: 'x'.repeat(LIMITS.unit),
				notes: 'x'.repeat(LIMITS.notes),
				quantity: String(LIMITS.quantity)
			}),
			categories
		);
		expect(parsed.ok).toBe(true);
	});
});

describe('parseShoppingNames', () => {
	it('trims, drops blanks and removes duplicates', () => {
		expect(parseShoppingNames(form({ items: [' rice ', '', 'rice', 'onion'] }))).toEqual({
			ok: true,
			value: ['rice', 'onion']
		});
	});

	it('needs at least one item', () => {
		expect(parseShoppingNames(form({ items: ['  '] })).ok).toBe(false);
		expect(parseShoppingNames(new FormData()).ok).toBe(false);
	});

	it('caps how many and how long', () => {
		const many = Array.from({ length: LIMITS.shoppingItems + 1 }, (_, i) => `item ${i}`);
		expect(parseShoppingNames(form({ items: many })).ok).toBe(false);
		expect(parseShoppingNames(form({ items: ['x'.repeat(LIMITS.name + 1)] })).ok).toBe(false);
	});
});
