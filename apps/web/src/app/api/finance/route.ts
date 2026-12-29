/**
 * Finance API routes
 * GET : List payment transactions + fee stats
 */
import { NextRequest, NextResponse } from "next/server";
import { getTransactions, getFeeStats, getFeeStructures, getInvoices } from "@/services/financeService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const status = req.nextUrl.searchParams.get("status") || "All";
    const [transactions, stats, feeStructures, invoices] = await Promise.all([
      getTransactions(organizationId, status),
      getFeeStats(organizationId),
      getFeeStructures(organizationId),
      getInvoices(organizationId),
    ]);
    return NextResponse.json({
      ...transactions,
      stats,
      feeStructures,
      invoices,
    });
  } catch (error) {
    console.error("GET /api/finance failed:", error);
    return NextResponse.json({ error: "Failed to fetch finance data" }, { status: 500 });
  }
}
