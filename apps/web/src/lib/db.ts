/**
 * Database client for Neon Postgres using @neondatabase/serverless
 * Used by Next.js API routes (server-side)
 */
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL environment variable is not set");
}

// Create pooled HTTP SQL client for serverless environments
export const db = neon(databaseUrl);

/** Typed tagged-template helper: returns rows cast to T. */
export async function query<T>(strings: TemplateStringsArray, ...values: unknown[]): Promise<T[]> {
  const rows = (await (db as any)(strings, ...values)) as T[];
  return rows;
}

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