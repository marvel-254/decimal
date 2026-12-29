/**
 * Database client for Neon Postgres using @neondatabase/serverless
 * Used by Next.js API routes (server-side)
 */
import { neon } from "@neondatabase/serverless";

/** Lazily-created pooled HTTP client. Resolved on first query so that builds
 *  (which collect page data without a DB connection) do not throw at import
 *  time when DATABASE_URL is absent. Runtime requests still need the env var. */
let client: ReturnType<typeof neon> | null = null;

function getDb(): ReturnType<typeof neon> {
  if (client) return client;
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is not set");
  }
  client = neon(databaseUrl);
  return client;
}

export async function query<T>(strings: TemplateStringsArray, ...values: unknown[]): Promise<T[]> {
  const rows = (await (getDb() as any)(strings, ...values)) as T[];
  return rows;
}

/**
 * Lazily-invoked tagged-template client, for modules that write
 * `db\`SELECT ${x}\`` directly. Resolves the connection on first invocation.
 */
export const db: ReturnType<typeof neon> = (() => {
  return ((strings: TemplateStringsArray, ...values: unknown[]) =>
    (getDb() as any)(strings, ...values)) as any as ReturnType<typeof neon>;
})();

// UUID validation regex
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUUID(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

/**
 * Helper for camelCase to snake_case conversion
 */
export function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/**
 * Helper for snake_case to camelCase conversion
 */
export function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}