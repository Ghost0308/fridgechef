import Database from 'better-sqlite3';
import { getTableConfig, type SQLiteTable } from 'drizzle-orm/sqlite-core';
import { describe, expect, it } from 'vitest';
import { ensureSchema } from './bootstrap';
import * as schema from './schema';

type Column = { name: string; notnull: number; pk: number; dflt_value: string | null };

const tables: SQLiteTable[] = [schema.categories, schema.items, schema.recipes, schema.recipeIngredients];

function columnsOf(sqlite: Database.Database, table: string): Column[] {
	return sqlite.prepare(`PRAGMA table_info(${table})`).all() as Column[];
}

describe('ensureSchema', () => {
	it('creates every table on an empty database', () => {
		const sqlite = new Database(':memory:');
		ensureSchema(sqlite);
		const names = (sqlite.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all() as Array<{
			name: string;
		}>).map((t) => t.name);
		for (const table of tables) expect(names).toContain(getTableConfig(table).name);
	});

	// If schema.ts changes and bootstrap.ts doesn't, this is the test that fails.
	it.each(tables.map((t) => [getTableConfig(t).name, t] as const))(
		'matches the Drizzle schema for %s',
		(name, table) => {
			const sqlite = new Database(':memory:');
			ensureSchema(sqlite);
			const actual = new Map(columnsOf(sqlite, name).map((c) => [c.name, c]));
			const expected = getTableConfig(table).columns;

			expect([...actual.keys()].sort()).toEqual(expected.map((c) => c.name).sort());
			for (const column of expected) {
				const got = actual.get(column.name);
				expect(got, column.name).toBeDefined();
				expect(Boolean(got?.pk), `${name}.${column.name} primary key`).toBe(column.primary);
				expect(Boolean(got?.notnull), `${name}.${column.name} not null`).toBe(
					column.notNull || column.primary
				);
				expect(got?.dflt_value !== null, `${name}.${column.name} default`).toBe(
					column.hasDefault && !column.primary
				);
			}
		}
	);

	it('is safe to run twice', () => {
		const sqlite = new Database(':memory:');
		ensureSchema(sqlite);
		sqlite
			.prepare("INSERT INTO categories (name) VALUES ('Dairy')")
			.run();
		ensureSchema(sqlite);
		expect(sqlite.prepare('SELECT count(*) AS n FROM categories').get()).toEqual({ n: 1 });
	});

	it('upgrades a database from before the waste tracker', () => {
		const sqlite = new Database(':memory:');
		sqlite.exec(`
			CREATE TABLE items (
				id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
				name TEXT NOT NULL,
				category_id INTEGER,
				quantity REAL NOT NULL DEFAULT 1,
				unit TEXT NOT NULL DEFAULT 'pc',
				purchased_at INTEGER NOT NULL,
				expires_at INTEGER NOT NULL,
				notes TEXT DEFAULT '',
				used INTEGER NOT NULL DEFAULT 0,
				created_at INTEGER NOT NULL
			);
			INSERT INTO items (name, purchased_at, expires_at, used, created_at) VALUES ('Milk', 1, 2, 1, 1);
			INSERT INTO items (name, purchased_at, expires_at, used, created_at) VALUES ('Eggs', 1, 2, 0, 1);
		`);
		ensureSchema(sqlite);
		const rows = sqlite.prepare('SELECT name, outcome, resolved_at FROM items ORDER BY id').all();
		expect(rows).toEqual([
			{ name: 'Milk', outcome: 'used', resolved_at: null },
			{ name: 'Eggs', outcome: 'active', resolved_at: null }
		]);
	});
});
