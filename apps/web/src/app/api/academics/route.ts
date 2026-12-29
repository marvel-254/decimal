/**
 * Academics API routes
 * GET : Learning areas + assessment results
 */
import { NextRequest, NextResponse } from "next/server";
import { getLearningAreas, getAssessments } from "@/services/academicsService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const [learningAreas, assessments] = await Promise.all([
      getLearningAreas(organizationId),
      getAssessments(organizationId),
    ]);
    return NextResponse.json({ learningAreas, ...assessments });
  } catch (error) {
    console.error("GET /api/academics failed:", error);
    return NextResponse.json({ error: "Failed to fetch academics data" }, { status: 500 });
  }
}
