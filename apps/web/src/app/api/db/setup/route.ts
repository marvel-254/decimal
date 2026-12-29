/**
 * One-time database bootstrap (migrations + demo seed).
 *
 * Intended to be triggered after deploying so the production Neon database
 * has the schema and demo data.
 *
 * Hardening (2026-12):
 *   - POST only. A bootstrap that mutates the database must never be a GET.
 *   - Requires `x-setup-token` to match SETUP_SECRET using a constant-time
 *     comparison (crypto.timingSafeEqual) to avoid timing side channels.
 *   - Requires SETUP_ENABLED=true to be explicitly set in the environment so
 *     the route is inert by default in production (fail-closed).
 *   - Does not echo the secret or connection details in error responses.
 *
 * DELETE (or disable) this route once the database is initialized.
 */
import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import pg from "pg";
import { runMigrations } from "@decimal/backend/db/migrate";
import { runSeed } from "@decimal/backend/db/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

export async function POST(req: NextRequest) {
  // Fail closed: route only works when explicitly enabled.
  if (process.env.SETUP_ENABLED !== "true") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const secret = process.env.SETUP_SECRET;
  const token = req.headers.get("x-setup-token");

  if (!secret || !token || !safeEqual(token, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const connectionString =
    process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!connectionString) {
    return NextResponse.json(
      { error: "DATABASE_URL_UNPOOLED is not configured" },
      { status: 500 },
    );
  }

  const client = new pg.Client({ connectionString });
  try {
    await client.connect();
    await runMigrations(client);
    await runSeed(client);
    await client.end();
    return NextResponse.json({
      ok: true,
      message: "Migrations applied and demo seed complete.",
    });
  } catch (error) {
    await client.end().catch(() => {});
    console.error("DB setup failed:", error);
    return NextResponse.json(
      { error: "DB setup failed" },
      { status: 500 },
    );
  }
}

// GET is intentionally not implemented: bootstrapping a database is a
// side-effecting operation and must not be triggered by prefetches/crawlers.
export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
