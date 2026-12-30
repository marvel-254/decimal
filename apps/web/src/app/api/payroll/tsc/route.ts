/**
 * TSC records API routes
 * GET  : List TSC records
 * POST : Upsert a TSC record
 */
import { NextRequest, NextResponse } from "next/server";
import { getTscRecords, setTscRecord } from "@/services/payrollService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const records = await getTscRecords(organizationId);
    return NextResponse.json({ records });
  } catch (error) {
    console.error("GET /api/payroll/tsc failed:", error);
    return NextResponse.json({ error: "Failed to list TSC records" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { staffId, tscNumber, registrationDate, employmentStatus,
      teacherCategory, workloadLevel, station, county, subCounty } = body ?? {};
    if (!staffId || !tscNumber) {
      return NextResponse.json(
        { error: "staffId and tscNumber are required" },
        { status: 400 },
      );
    }
    const record = await setTscRecord(organizationId, {
      staffId,
      tscNumber,
      registrationDate: registrationDate ?? null,
      employmentStatus: employmentStatus ?? null,
      teacherCategory: teacherCategory ?? null,
      workloadLevel: workloadLevel ?? null,
      station: station ?? null,
      county: county ?? null,
      subCounty: subCounty ?? null,
    });
    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    console.error("POST /api/payroll/tsc failed:", error);
    return NextResponse.json({ error: "Failed to upsert TSC record" }, { status: 500 });
  }
}
