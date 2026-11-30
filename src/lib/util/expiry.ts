export function expiryStatus(expiresAt: Date, now = new Date()): 'fresh' | 'soon' | 'expired' {
	const ms = expiresAt.getTime() - now.getTime();
	const days = ms / (1000 * 60 * 60 * 24);
	if (days < 0) return 'expired';
	if (days <= 3) return 'soon';
	return 'fresh';
}

export function daysUntil(expiresAt: Date, now = new Date()): number {
	return Math.round((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
