import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

import * as schema from "./schema";

const databasePath =
  process.env.DATABASE_PATH ?? resolve(process.cwd(), "data/app.db");

mkdirSync(dirname(databasePath), { recursive: true });

const globalForDb = globalThis as unknown as {
  __secretSantaSqlite?: Database.Database;
};

const sqlite = globalForDb.__secretSantaSqlite ?? new Database(databasePath);

sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");
sqlite.pragma("busy_timeout = 5000");

if (process.env.NODE_ENV !== "production") {
  globalForDb.__secretSantaSqlite = sqlite;
}

export const db = drizzle(sqlite, { schema });
export { sqlite };
