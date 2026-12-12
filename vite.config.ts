/// <reference types="vitest/config" />
// FridgeChef keeps its data in a local SQLite file through a native module, so it
// runs as a Node server: `npm run build`, then `node build`.
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter()
		})
	],
	test: {
		include: ['src/**/*.test.ts'],
		coverage: {
			provider: 'v8',
			include: ['src/lib/**/*.ts'],
			exclude: ['src/lib/**/*.test.ts'],
			// CI fails if coverage drops below these.
			thresholds: { statements: 90, branches: 75, functions: 90, lines: 90 }
		}
	}
});
