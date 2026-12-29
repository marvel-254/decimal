import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type pg from "pg";
import { getDirectDatabaseUrl } from "./client";
import { loadBackendEnv } from "./env";

loadBackendEnv();

const migrationsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "migrations");

/**
 * Apply all pending migrations in order. Safe to call multiple times.
 * @param client - an open pg Client (or a compatible executor)
 */
export async function runMigrations(client: import("pg").Client): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS _decimal_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);

  const files = readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const existing = await client.query(
      "SELECT 1 FROM _decimal_migrations WHERE name = $1",
      [file],
    );

    if (existing.rowCount && existing.rowCount > 0) {
      console.log(`skip  ${file} (already applied)`);
      continue;
    }

    const sqlText = readFileSync(path.join(migrationsDir, file), "utf8");
    console.log(`apply ${file}`);

    try {
      await client.query("BEGIN");
      await client.query(sqlText);
      await client.query("INSERT INTO _decimal_migrations (name) VALUES ($1)", [file]);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }

  console.log("Migrations complete.");
}

async function migrate(): Promise<void> {
  const { Client } = (await import("pg")).default;
  const client = new Client({ connectionString: getDirectDatabaseUrl() });
  await client.connect();

  try {
    await runMigrations(client);
  } finally {
    await client.end();
  }
}

// Only auto-run when executed as a CLI script (tsx db/migrate.ts).
const isCli = process.argv[1]?.endsWith("migrate.ts");
if (isCli) {
  migrate().catch((error) => {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  });
}
