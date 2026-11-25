import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { resolve } from "node:path";

import { db } from "./index";

/**
 * Applique les migrations Drizzle. Idempotent : appelé au démarrage
 * du serveur (voir src/instrumentation.ts).
 */
export function runMigrations(): void {
  const migrationsFolder =
    process.env.MIGRATIONS_PATH ?? resolve(process.cwd(), "drizzle");

  migrate(db, { migrationsFolder });
}
