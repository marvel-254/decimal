/**
 * Finance API — fee structures.
 *   GET  : list fee structures for the organization
 *   POST : create a fee structure (service-side; validated)
 */
import { NextRequest, NextResponse } from "next/server";
import { listFeeStructures, getSql } from "@/lib/finance";

export const runtime = "nodejs";

function orgIdFrom(req: NextRequest): string {
  return req.nextUrl.searchParams.get("organizationId") ?? "00000000-0000-4000-8000-000000000001";
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const structures = await listFeeStructures(organizationId);
    return NextResponse.json({ structures }, { status: 200 });
  } catch (error) {
    console.error("GET /api/finance/fee-structures failed:", error);
    return NextResponse.json({ error: "Failed to fetch fee structures" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const organizationId = orgIdFrom(req);
    const { name, grade, term, amount } = body ?? {};

    if (!name || !grade || !term || typeof amount !== "number" || amount < 0) {
      return NextResponse.json({ error: "name, grade, term, and non-negative amount are required" }, { status: 400 });
    }

    const sql = getSql();
    const rows = (await sql`
      INSERT INTO fee_structures (organization_id, name, grade, term, amount)
      VALUES (${organizationId}::uuid, ${name}, ${grade}, ${term}, ${amount}::numeric)
      RETURNING id, organization_id, name, grade, term, amount, currency, active, comments
    `) as any[];
    if (rows.length === 0) return NextResponse.json({ error: "Failed to create fee structure" }, { status: 500 });
    const r = rows[0];
    return NextResponse.json(
      {
        structure: {
          id: r.id,
          organizationId: r.organization_id,
          name: r.name,
          grade: r.grade,
          term: r.term,
          amount: Number(r.amount),
          currency: r.currency,
          active: r.active,
          comments: r.comments ?? null,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/finance/fee-structures failed:", error);
    return NextResponse.json({ error: "Failed to create fee structure" }, { status: 500 });
  }
}
