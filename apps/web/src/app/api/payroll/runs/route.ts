/**
 * Payroll runs API routes
 * GET  : List payroll runs with lines
 * POST : Compute a new payroll run
 */
import { NextRequest, NextResponse } from "next/server";
import { getPayrollRuns, runPayroll } from "@/services/payrollService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const runs = await getPayrollRuns(organizationId);
    return NextResponse.json({ runs });
  } catch (error) {
    console.error("GET /api/payroll/runs failed:", error);
    return NextResponse.json({ error: "Failed to list payroll runs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { payPeriod, salaryMonth, createdBy, staff } = body ?? {};
    if (!payPeriod || !salaryMonth || !Array.isArray(staff) || staff.length === 0) {
      return NextResponse.json(
        { error: "payPeriod, salaryMonth, and non-empty staff array are required" },
        { status: 400 },
      );
    }
    const run = await runPayroll(organizationId, {
      payPeriod,
      salaryMonth,
      createdBy: createdBy ?? null,
      staff,
    });
    return NextResponse.json({ run }, { status: 201 });
  } catch (error) {
    console.error("POST /api/payroll/runs failed:", error);
    return NextResponse.json({ error: "Failed to compute payroll run" }, { status: 500 });
  }
}
