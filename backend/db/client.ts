import { neon } from "@neondatabase/serverless";
import { loadBackendEnv } from "./env";

export type NeonSql = ReturnType<typeof neon>;

let cached: { url: string; sql: NeonSql } | null = null;

export function getDatabaseUrl(): string {
  loadBackendEnv();
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Run `neon env pull` or add the pooled Neon connection string to your environment.",
    );
  }
  return url;
}

/** Direct (non-pooled) connection string for migrations and admin tasks. */
export function getDirectDatabaseUrl(): string {
  loadBackendEnv();
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL_UNPOOLED (or DATABASE_URL) is not configured. Run `neon env pull` first.",
    );
  }
  return url;
}

/**
 * Lazily create a Neon HTTP SQL client for one-shot queries. Safe for
 * serverless/Next.js route handlers because queries go over HTTPS rather than
 * holding a TCP connection open.
 */
export function getSql(): NeonSql {
  const url = getDatabaseUrl();
  if (!cached || cached.url !== url) {
    cached = { url, sql: neon(url) };
  }
  return cached.sql;
}
