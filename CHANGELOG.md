# FridgeChef Changelog

## 2026-12-01

- Fixed numbered recipe-step parsing on `/recipes/[id]` via `parseSteps()` so numbered steps no longer split into stray digits.
- Added waste tracking (`outcome`: `active` / `used` / `wasted`) with safe SQLite column migration, Dashboard Food Saved summary, and food-group balance bars.
- Added filter tabs and search on `/items`, search and tag/time filters on `/recipes`, serving scaler and "I cooked this" deduction on `/recipes/[id]`, and accessible checkboxes + "Add checked to fridge" on `/shopping`.
- Added unit tests in `src/lib/util/recipes.test.ts` and replaced scaffold README.
