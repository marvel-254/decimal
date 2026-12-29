/**
 * One-time database bootstrap (migrations + demo seed).
 *
 * Intended to be triggered after deploying so the production Neon database
 * has the schema and demo data. Protected by the `x-setup-token` header
 * matching DATABASE_URL_UNPOOLED-free SESSION_SECRET. Safe to run repeatedly.
 *
 * DELETE (or disable) this route once the database is initialized.
 */
import { NextRequest, NextResponse } from "next/server";
import pg from "pg";
import { runMigrations } from "@decimal/backend/db/migrate";
import { runSeed } from "@decimal/backend/db/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const secret = process.env.SETUP_SECRET;
  const token = req.headers.get("x-setup-token");

  if (!secret || !token || token !== secret) {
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
      { error: "DB setup failed", detail: String(error) },
      { status: 500 },
    );
  }
}
