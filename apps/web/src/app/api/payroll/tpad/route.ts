/**
 * TPAD appraisals API routes
 * GET  : List TPAD appraisals (optional ?staffId=)
 * POST : Upsert a TPAD appraisal
 */
import { NextRequest, NextResponse } from "next/server";
import { getTpadAppraisals, setTpadAppraisal } from "@/services/payrollService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const staffId = req.nextUrl.searchParams.get("staffId") || undefined;
    const appraisals = await getTpadAppraisals(organizationId, staffId);
    return NextResponse.json({ appraisals });
  } catch (error) {
    console.error("GET /api/payroll/tpad failed:", error);
    return NextResponse.json({ error: "Failed to list TPAD appraisals" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { staffId, appraisalPeriod, lessonDeliveryRating, learnerOutcomesRating,
      professionalDevelopmentRating, overallRating, comments, appraisedBy } = body ?? {};
    if (!staffId || !appraisalPeriod) {
      return NextResponse.json(
        { error: "staffId and appraisalPeriod are required" },
        { status: 400 },
      );
    }
    const appraisal = await setTpadAppraisal(organizationId, {
      staffId,
      appraisalPeriod,
      lessonDeliveryRating: lessonDeliveryRating ?? null,
      learnerOutcomesRating: learnerOutcomesRating ?? null,
      professionalDevelopmentRating: professionalDevelopmentRating ?? null,
      overallRating: overallRating ?? null,
      comments: comments ?? null,
      appraisedBy: appraisedBy ?? null,
    });
    return NextResponse.json({ appraisal }, { status: 201 });
  } catch (error) {
    console.error("POST /api/payroll/tpad failed:", error);
    return NextResponse.json({ error: "Failed to upsert TPAD appraisal" }, { status: 500 });
  }
}
