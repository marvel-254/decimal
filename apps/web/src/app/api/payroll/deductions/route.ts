/**
 * Statutory deductions API route
 * GET /api/payroll/deductions?gross=50000 — compute PAYE, NSSF, SHIF, Housing Levy
 */
import { NextRequest, NextResponse } from "next/server";
import { getStatutoryDeductions } from "@/services/payrollService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const gross = Number(req.nextUrl.searchParams.get("gross") ?? "0");
    if (!Number.isFinite(gross) || gross < 0) {
      return NextResponse.json({ error: "gross must be a non-negative number" }, { status: 400 });
    }
    return NextResponse.json({ grossPay: gross, ...getStatutoryDeductions(gross) });
  } catch (error) {
    console.error("GET /api/payroll/deductions failed:", error);
    return NextResponse.json({ error: "Failed to compute deductions" }, { status: 500 });
  }
}
