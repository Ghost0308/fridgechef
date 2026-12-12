import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

const sqlite = new Database('fridgechef.db');
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

// Safely add new columns to existing local SQLite databases without losing data.
const itemCols = sqlite.prepare('PRAGMA table_info(items)').all() as Array<{ name: string }>;
const colNames = new Set(itemCols.map((c) => c.name));
if (itemCols.length > 0) {
	if (!colNames.has('outcome')) {
		sqlite.exec("ALTER TABLE items ADD COLUMN outcome TEXT NOT NULL DEFAULT 'active'");
		sqlite.exec("UPDATE items SET outcome = 'used' WHERE used = 1");
	}
	if (!colNames.has('resolved_at')) {
		sqlite.exec('ALTER TABLE items ADD COLUMN resolved_at INTEGER');
	}
}

export const db = drizzle(sqlite, { schema });
export { sqlite };
