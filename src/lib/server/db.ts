import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { ensureSchema } from './bootstrap';
import * as schema from './schema';

// Where the database lives. Defaults to fridgechef.db in the working directory;
// point it at a persistent volume in production.
const sqlite = new Database(process.env.FRIDGECHEF_DB_PATH || 'fridgechef.db');
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

// Creates the tables on a fresh install and upgrades older databases.
ensureSchema(sqlite);

export const db = drizzle(sqlite, { schema });
export { sqlite };
