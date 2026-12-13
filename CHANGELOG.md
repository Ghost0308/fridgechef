# FridgeChef Changelog

## 2026-12-13

- Fixed adding, updating and removing anything from a browser. The `no-referrer` policy made browsers send `Origin: null` on form posts, which SvelteKit rejects as cross-site, so every form failed with a 403. The policy is now `same-origin`, which still keeps the referrer from other sites.

## 2026-12-12

- Fixed a fresh install. The tables were never created, so a new clone failed with "no such table" on the first page. The schema is now created on start, and older databases still get the waste-tracking columns.
- The database path is set with `FRIDGECHEF_DB_PATH` (the old `.env.example` named a variable nothing read).
- Switched to `@sveltejs/adapter-node` so `npm run build` gives a server you can run with `node build`, and dropped the unused `drizzle-kit`, which pulled in four moderate advisories.
- Added a Content-Security-Policy and the usual security headers, and bundled the fonts instead of loading them from Google Fonts.
- Form posts are checked on the server: length limits, quantity limits, and an unknown category is a 400 instead of a foreign key crash.
- Tests now cover the data layer and the forms, with coverage thresholds in `vite.config.ts`.
- Added CI, security scanning, Dependabot, SECURITY.md and an MIT license.

## 2026-12-01

- Fixed numbered recipe-step parsing on `/recipes/[id]` via `parseSteps()` so numbered steps no longer split into stray digits.
- Added waste tracking (`outcome`: `active` / `used` / `wasted`) with safe SQLite column migration, Dashboard Food Saved summary, and food-group balance bars.
- Added filter tabs and search on `/items`, search and tag/time filters on `/recipes`, serving scaler and "I cooked this" deduction on `/recipes/[id]`, and accessible checkboxes + "Add checked to fridge" on `/shopping`.
- Added unit tests in `src/lib/util/recipes.test.ts` and replaced scaffold README.
