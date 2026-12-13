import { describe, it, expect } from 'vitest';
import { expiryStatus, daysUntil, freshnessLabel, shelfDay, shortDate, SHELF_DAYS, SHELF_LABELS } from './expiry';
import { guessCategory } from './categories';

const now = new Date('2026-11-30T00:00:00Z');

describe('expiryStatus', () => {
	it('marks past dates expired', () => {
		expect(expiryStatus(new Date('2026-11-29T00:00:00Z'), now)).toBe('expired');
	});
	it('marks dates within 3 days as soon', () => {
		expect(expiryStatus(new Date('2026-12-02T00:00:00Z'), now)).toBe('soon');
		expect(expiryStatus(new Date('2026-12-03T00:00:00Z'), now)).toBe('soon');
	});
	it('marks dates beyond 3 days as fresh', () => {
		expect(expiryStatus(new Date('2026-12-10T00:00:00Z'), now)).toBe('fresh');
	});
	it('marks the same day as soon', () => {
		expect(expiryStatus(new Date('2026-11-30T00:00:00Z'), now)).toBe('soon');
	});
	it('keeps an item good for the whole of its expiry date', () => {
		const lateEvening = new Date('2026-11-30T22:00:00Z');
		expect(expiryStatus(new Date('2026-11-30T00:00:00Z'), lateEvening)).toBe('soon');
		expect(expiryStatus(new Date('2026-11-30T00:00:00Z'), new Date('2026-12-01T00:00:00Z'))).toBe('expired');
	});
});

describe('daysUntil', () => {
	it('returns rounded day difference', () => {
		expect(daysUntil(new Date('2026-12-05T00:00:00Z'), now)).toBe(5);
		expect(daysUntil(new Date('2026-11-25T00:00:00Z'), now)).toBe(-5);
	});
});

describe('shelfDay', () => {
	const afternoon = new Date('2026-11-30T15:00:00Z');
	const on = (date: string) => shelfDay(new Date(`${date}T00:00:00Z`), afternoon);

	it('puts items in the column for their day', () => {
		expect(on('2026-11-28')).toBe('past');
		expect(on('2026-11-29')).toBe('past');
		expect(on('2026-11-30')).toBe(0);
		expect(on('2026-12-01')).toBe(1);
		expect(on('2026-12-02')).toBe(2);
		expect(on('2026-12-03')).toBe(3);
		expect(on('2026-12-04')).toBeNull();
	});

	it('has a label for every column', () => {
		expect(SHELF_DAYS.map((d) => SHELF_LABELS[d])).toEqual([
			'Past date',
			'Today',
			'Tomorrow',
			'In 2 days',
			'In 3 days'
		]);
	});
});

describe('guessCategory', () => {
	it('recognises common foods', () => {
		expect(guessCategory('Greek yogurt')).toBe('Dairy & eggs');
		expect(guessCategory('Chicken thighs')).toBe('Meat & fish');
		expect(guessCategory('Cherry Tomatoes')).toBe('Produce');
		expect(guessCategory('Basmati rice')).toBe('Grains & pasta');
		expect(guessCategory('Orange juice')).toBe('Beverages');
		expect(guessCategory('Soy sauce')).toBe('Pantry');
	});

	it('lets "frozen" win, and gives up on unknown names', () => {
		expect(guessCategory('Frozen peas')).toBe('Frozen');
		expect(guessCategory('Leftover dal')).toBeNull();
		expect(guessCategory('')).toBeNull();
	});
});

describe('freshnessLabel and shortDate', () => {
	const afternoon = new Date('2026-11-30T15:00:00Z');
	const label = (date: string) => freshnessLabel(new Date(`${date}T00:00:00Z`), afternoon);

	it('says what to do in plain words', () => {
		expect(label('2026-11-27')).toBe('3 days past');
		expect(label('2026-11-29')).toBe('1 day past');
		expect(label('2026-11-30')).toBe('use today');
		expect(label('2026-12-01')).toBe('use tomorrow');
		expect(label('2026-12-03')).toBe('use in 3 days');
		expect(label('2026-12-20')).toBe('fresh');
	});

	it('formats dates without the time zone moving them', () => {
		expect(shortDate(new Date('2026-12-13T00:00:00Z'))).toBe('13 Dec');
	});
});
