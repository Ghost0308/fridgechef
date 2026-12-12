import type Database from 'better-sqlite3';

/**
 * Creates every table FridgeChef needs, then upgrades databases made by older
 * versions. Safe to run on every start: each step only does work when needed.
 *
 * The CREATE statements mirror schema.ts. bootstrap.test.ts compares the two
 * column by column, so a schema change without a matching change here fails CI.
 */
export function ensureSchema(sqlite: Database.Database): void {
	sqlite.exec(`
		CREATE TABLE IF NOT EXISTS categories (
			id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
			name TEXT NOT NULL,
			emoji TEXT NOT NULL DEFAULT '🥗',
			sort_order INTEGER NOT NULL DEFAULT 0
		);

		CREATE TABLE IF NOT EXISTS items (
			id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
			name TEXT NOT NULL,
			category_id INTEGER REFERENCES categories(id),
			quantity REAL NOT NULL DEFAULT 1,
			unit TEXT NOT NULL DEFAULT 'pc',
			purchased_at INTEGER NOT NULL,
			expires_at INTEGER NOT NULL,
			notes TEXT DEFAULT '',
			used INTEGER NOT NULL DEFAULT 0,
			outcome TEXT NOT NULL DEFAULT 'active',
			resolved_at INTEGER,
			created_at INTEGER NOT NULL
		);

		CREATE TABLE IF NOT EXISTS recipes (
			id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
			title TEXT NOT NULL,
			description TEXT NOT NULL DEFAULT '',
			minutes INTEGER NOT NULL DEFAULT 30,
			servings INTEGER NOT NULL DEFAULT 2,
			tags TEXT NOT NULL DEFAULT '',
			steps TEXT NOT NULL DEFAULT ''
		);

		CREATE TABLE IF NOT EXISTS recipe_ingredients (
			id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
			recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
			name TEXT NOT NULL,
			optional INTEGER NOT NULL DEFAULT 0
		);
	`);

	// Databases from before the waste tracker have no outcome or resolved_at column.
	const columns = new Set(
		(sqlite.prepare('PRAGMA table_info(items)').all() as Array<{ name: string }>).map((c) => c.name)
	);
	if (!columns.has('outcome')) {
		sqlite.exec("ALTER TABLE items ADD COLUMN outcome TEXT NOT NULL DEFAULT 'active'");
		sqlite.exec("UPDATE items SET outcome = 'used' WHERE used = 1");
	}
	if (!columns.has('resolved_at')) {
		sqlite.exec('ALTER TABLE items ADD COLUMN resolved_at INTEGER');
	}
}
