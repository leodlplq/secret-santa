export async function register() {
  if (
    process.env.NEXT_RUNTIME === "nodejs" &&
    process.env.SKIP_DB_BOOTSTRAP !== "1"
  ) {
    const { runMigrations } = await import("./lib/db/migrate");
    runMigrations();
  }
}
