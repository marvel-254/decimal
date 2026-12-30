/**
 * Statutory remittances API routes
 * GET  : List remittances
 * POST : Upsert a remittance
 */
import { NextRequest, NextResponse } from "next/server";
import {
  getStatutoryRemittances,
  setStatutoryRemittance,
} from "@/services/payrollService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const remittances = await getStatutoryRemittances(organizationId);
    return NextResponse.json({ remittances });
  } catch (error) {
    console.error("GET /api/payroll/remittances failed:", error);
    return NextResponse.json(
      { error: "Failed to list statutory remittances" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { authority, period, amountDue, amountPaid, status, dueDate,
      paidDate, reference, notes } = body ?? {};
    if (!authority || !period) {
      return NextResponse.json(
        { error: "authority and period are required" },
        { status: 400 },
      );
    }
    const remittance = await setStatutoryRemittance(organizationId, {
      authority,
      period,
      amountDue: amountDue ?? 0,
      amountPaid: amountPaid ?? 0,
      status: status ?? "PENDING",
      dueDate: dueDate ?? null,
      paidDate: paidDate ?? null,
      reference: reference ?? null,
      notes: notes ?? null,
    });
    return NextResponse.json({ remittance }, { status: 201 });
  } catch (error) {
    console.error("POST /api/payroll/remittances failed:", error);
    return NextResponse.json({ error: "Failed to upsert remittance" }, { status: 500 });
  }
}
