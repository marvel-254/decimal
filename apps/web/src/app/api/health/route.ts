/**
 * Health check endpoint.
 * GET /api/health — reports application and database connectivity.
 *
 * Returns 200 when the app is up and the database responds, 503 otherwise.
 */
import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DB_TIMEOUT_MS = 8000;

type DatabaseHealth = {
  status: "ok" | "error";
  latencyMs: number;
};

async function checkDatabase(): Promise<DatabaseHealth> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return { status: "error", latencyMs: 0 };
  }

  const startedAt = Date.now();
  try {
    const sql = neon(databaseUrl);
    await Promise.race([
      sql`SELECT 1`,
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("database timeout")), DB_TIMEOUT_MS),
      ),
    ]);
    return { status: "ok", latencyMs: Date.now() - startedAt };
  } catch {
    return { status: "error", latencyMs: Date.now() - startedAt };
  }
}

export async function GET() {
  const startedAt = Date.now();
  const database = await checkDatabase();
  const healthy = database.status === "ok";

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "decimal-web",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      responseTimeMs: Date.now() - startedAt,
      checks: {
        database,
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
