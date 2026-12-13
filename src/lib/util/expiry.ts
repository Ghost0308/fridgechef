const DAY = 1000 * 60 * 60 * 24;

/**
 * An item is good through the whole of its expiry date, so it only counts as
 * expired once that day is over. "Soon" is anything within the next 3 days.
 */
export function expiryStatus(expiresAt: Date, now = new Date()): 'fresh' | 'soon' | 'expired' {
	const days = (expiresAt.getTime() - now.getTime()) / DAY;
	if (days <= -1) return 'expired';
	if (days <= 3) return 'soon';
	return 'fresh';
}

export function daysUntil(expiresAt: Date, now = new Date()): number {
	return Math.round((expiresAt.getTime() - now.getTime()) / DAY);
}

export type ShelfDay = 'past' | 0 | 1 | 2 | 3;

/**
 * Which column of the "use first" shelf an item belongs on: past its date,
 * today, tomorrow, or in 2 or 3 days. Fresher items aren't on the shelf.
 */
export function shelfDay(expiresAt: Date, now = new Date()): ShelfDay | null {
	const days = (expiresAt.getTime() - now.getTime()) / DAY;
	if (days <= -1) return 'past';
	if (days > 3) return null;
	return Math.max(0, Math.ceil(days)) as 0 | 1 | 2 | 3;
}

export const SHELF_DAYS: readonly ShelfDay[] = ['past', 0, 1, 2, 3];

export const SHELF_LABELS: Record<ShelfDay, string> = {
	past: 'Past date',
	0: 'Today',
	1: 'Tomorrow',
	2: 'In 2 days',
	3: 'In 3 days'
};

/** A short, plain label for how fresh an item is, like "use today" or "2 days past". */
export function freshnessLabel(expiresAt: Date, now = new Date()): string {
	const day = shelfDay(expiresAt, now);
	if (day === null) return 'fresh';
	if (day === 'past') {
		const over = Math.floor((now.getTime() - expiresAt.getTime()) / DAY);
		return over <= 1 ? '1 day past' : `${over} days past`;
	}
	if (day === 0) return 'use today';
	if (day === 1) return 'use tomorrow';
	return `use in ${day} days`;
}

/** "13 Dec" for an expiry date. Dates are stored as UTC midnight, so they're read in UTC. */
export function shortDate(date: Date): string {
	return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}
