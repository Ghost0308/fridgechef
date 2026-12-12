# FridgeChef

FridgeChef helps a household waste less food. You keep track of what's in the fridge, it shows what's about to go off in the next 3 days, suggests recipes from what you already have, and records whether each item got used or thrown away.

## What it does

- The dashboard counts expired, expiring and fresh items, shows how much food you've saved versus wasted and how balanced the fridge is across food groups, and lets you mark items used or wasted in one click.
- `/items` is the fridge itself. Add items with a quantity, unit, category and expiry date, then filter by active, expiring, used or wasted, or search by name and notes.
- `/recipes` ranks the built-in recipes by how many of their ingredients you have (so "onion" matches "Onions"). A recipe page scales servings, marks what you have and what you need, and "I cooked this" marks those ingredients as used.
- `/shopping` gathers the missing ingredients for your closest recipe matches. Ticked items are remembered in the browser, and you can add them straight to the fridge once you've bought them.

## Stack

SvelteKit with Svelte 5 runes and TypeScript, Tailwind CSS 4, SQLite through `better-sqlite3` and Drizzle ORM, and Vitest. It runs as a Node server with `@sveltejs/adapter-node`.

## Running it locally

You need Node 22.12 or newer.

```bash
npm install
npm run dev -- --port 4312
```

The database is created on first start (`fridgechef.db` in the project folder), along with the default categories and recipes. Set `FRIDGECHEF_DB_PATH` to keep it somewhere else.

## Running it for real

```bash
npm ci
npm run build
HOST=127.0.0.1 PORT=3000 ORIGIN=http://127.0.0.1:3000 FRIDGECHEF_DB_PATH=/srv/fridgechef/fridgechef.db node build
```

`node build` doesn't read `.env` on its own. Either export the variables or run `node --env-file=.env build`. `.env.example` lists them all.

`ORIGIN` has to be the exact URL people open, because SvelteKit refuses form posts from any other origin. Behind a reverse proxy that's the public URL, for example `ORIGIN=https://fridge.example.com`.

FridgeChef has no login. Anyone who can reach it can read and change the fridge, so keep it on `127.0.0.1` or your home network, or put it behind a proxy that does authentication. More on that in [SECURITY.md](SECURITY.md).

## Checks

```bash
npm run check          # svelte-check and TypeScript
npm run test:coverage  # tests, failing below the coverage thresholds in vite.config.ts
npm run build
```

CI runs those on Node 22 and 24, then starts the built server on an empty database and checks every page, the security headers and form validation. It also runs `npm audit`, `npm audit signatures`, zizmor on the workflows and gitleaks, plus CodeQL and OpenSSF Scorecard once the repo is public.

## License

MIT
