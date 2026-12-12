import { describe, expect, it } from 'vitest';
import {
	computeWasteStats,
	normalizeIngredient,
	parseSteps,
	summarizeFoodGroups
} from './recipes';

describe('recipe and waste utilities', () => {
	it('parses numbered recipe steps without stray step numbers', () => {
		const raw =
			'1. Chop all vegetables. 2. Heat oil, fry garlic. 3. Add veg, stir 6 min. 4. Serve over rice.';
		expect(parseSteps(raw)).toEqual([
			'Chop all vegetables.',
			'Heat oil, fry garlic.',
			'Add veg, stir 6 min.',
			'Serve over rice.'
		]);
	});

	it('parses unnumbered steps cleanly', () => {
		expect(parseSteps('Wash greens. Toss with dressing.')).toEqual([
			'Wash greens.',
			'Toss with dressing.'
		]);
		expect(parseSteps('   ')).toEqual([]);
	});

	it('normalizes plurals for ingredient matching', () => {
		expect(normalizeIngredient('Tomatoes')).toBe('tomato');
		expect(normalizeIngredient('Berries')).toBe('berry');
		expect(normalizeIngredient('Eggs')).toBe('egg');
		expect(normalizeIngredient('garlic')).toBe('garlic');
	});

	it('computes waste savings percentage accurately', () => {
		const stats = computeWasteStats([
			{ outcome: 'used' },
			{ outcome: 'used' },
			{ outcome: 'used' },
			{ outcome: 'wasted' },
			{ outcome: 'active' }
		]);
		expect(stats).toEqual({
			usedCount: 3,
			wastedCount: 1,
			activeCount: 1,
			savedPercent: 75
		});
	});

	it('summarizes food group distribution', () => {
		const summary = summarizeFoodGroups([
			{ categoryName: 'Produce' },
			{ categoryName: 'Produce' },
			{ categoryName: 'Dairy & eggs' },
			{ categoryName: null }
		]);
		expect(summary[0]).toEqual({ label: 'Produce', count: 2, percent: 50 });
		expect(summary).toHaveLength(3);
	});
});
