# Security policy

## What FridgeChef holds

A list of food: item names, quantities, categories, expiry dates, notes, and whether each item was used or wasted. The recipes are built in. There are no accounts, no payments and nothing about the people in the household, unless someone types it into a note.

Everything lives in one SQLite file on the machine running the server. The shopping list's ticked boxes are kept in the browser's `localStorage`. The app makes no outside requests, so no analytics, no font CDN and no third-party scripts.

## Threat model

FridgeChef is meant for one household on a trusted network. The thing to know first is that it has no login, so anyone who can reach the server can read and change the fridge. That's fine on `127.0.0.1` or a home LAN. Anywhere else, put it behind a reverse proxy that does authentication (basic auth, an SSO proxy, a VPN) and serve it over HTTPS.

| Risk | What FridgeChef does |
|---|---|
| Another site submitting forms in the background (CSRF) | SvelteKit refuses form posts whose `Origin` isn't the app's own, so `ORIGIN` has to be set to the real URL |
| Script injection through item names or notes | Svelte escapes everything it renders, there's no `{@html}`, and a Content-Security-Policy only allows the app's own scripts plus SvelteKit's nonce |
| Being framed or sniffed | `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` |
| Leaking where you came from | `Referrer-Policy: same-origin`, so other sites never see a referrer, and fonts are bundled instead of loaded from a CDN |
| Oversized or malformed form posts | Lengths, quantities and ids are checked on the server, and an unknown category is a 400, not a crash |
| SQL injection | Every query goes through Drizzle with bound parameters |
| A tampered dependency | The lockfile is committed, CI installs with `npm ci --ignore-scripts` and runs `npm audit` and `npm audit signatures`, and Dependabot waits 7 days before new releases |

Out of scope: anyone with access to the machine or the database file, and browser extensions reading the page.

## Reporting a problem

Please don't open a public issue for a security problem. Once the repository is public, report it privately through GitHub instead:

https://github.com/Ghost0308/fridgechef/security/advisories/new

I'll reply within 7 days, and if the report checks out I'll aim to ship a fix within 90 days, usually much sooner, and credit you if you'd like that.
