import { describe, it, expect } from 'vitest';
import { expiryStatus, daysUntil } from './expiry';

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
});

describe('daysUntil', () => {
	it('returns rounded day difference', () => {
		expect(daysUntil(new Date('2026-12-05T00:00:00Z'), now)).toBe(5);
		expect(daysUntil(new Date('2026-11-25T00:00:00Z'), now)).toBe(-5);
	});
});
