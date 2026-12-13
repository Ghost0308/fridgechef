import type { Handle } from '@sveltejs/kit/hooks';
import { seedCategories } from '#lib/server/items';
import { seedRecipes } from '#lib/server/recipes';

let seeded = false;

// The Content-Security-Policy itself is set in vite.config.ts, where SvelteKit can
// add nonces for its own inline scripts. These cover the rest.
const SECURITY_HEADERS: Record<string, string> = {
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'DENY',
	// Not no-referrer: under that, browsers send `Origin: null` on form posts, and
	// SvelteKit's cross-site check then rejects every form in the app with a 403.
	'Referrer-Policy': 'same-origin',
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
	'Cross-Origin-Opener-Policy': 'same-origin'
};

export const handle: Handle = async ({ event, resolve }) => {
	if (!seeded) {
		try {
			seedCategories();
			seedRecipes();
			seeded = true;
		} catch (e) {
			console.error('seed failed', e);
		}
	}
	const response = await resolve(event);
	for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
		if (!response.headers.has(name)) response.headers.set(name, value);
	}
	return response;
};
