# FridgeChef - Fridge-to-Recipe & Waste Tracker

FridgeChef helps households cut food waste by tracking what is in the fridge, surfacing items expiring within 3 days, matching recipes against on-hand ingredients, and recording used vs. wasted outcomes.

## Features

- **Dashboard**: expired, expiring soon (within 3 days), fresh counts, food-saved rate, food-group balance across active inventory, and quick Used/Wasted resolution buttons.
- **Fridge Inventory (`/items`)**: add items with quantity, unit, category, and expiry date; filter by Active, Expiring, Used, Wasted, or All; search by name or notes.
- **Recipe Matcher (`/recipes` & `/recipes/[id]`)**: ranks seeded recipes by ingredient match percentage (with plural normalization), search and tag/time filters, serving scaler (`0.5x`, `1x`, `2x`), live Have/Need indicators, and one-click "I cooked this" deduction.
- **Shopping List (`/shopping`)**: aggregates missing ingredients for top-matching recipes, persists checked items in `localStorage`, and adds purchased items straight back into your fridge.

## Stack

- SvelteKit + Svelte 5 (Runes) + TypeScript
- Tailwind CSS v4
- SQLite (`better-sqlite3`) + Drizzle ORM
- Vitest + `svelte-check`

## Local Setup

```bash
npm install
npm run dev -- --port 4312
```

## Checks

```bash
npm run check
npm test
npm run build
```
