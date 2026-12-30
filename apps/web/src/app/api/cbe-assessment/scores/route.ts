/**
 * CBE Assessment API — Rubric-based assessment scores.
 *   GET  : list rubric scores (optionally by student/assessment)
 *   POST : save (upsert) a rubric score
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listRubricScores,
  saveRubricScore,
} from "@/lib/cbe-assessment";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const params = req.nextUrl.searchParams;
    const scores = await listRubricScores(organizationId, {
      studentId: params.get("studentId") || undefined,
      assessmentId: params.get("assessmentId") || undefined,
    });
    return NextResponse.json({ scores }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cbe-assessment/scores failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch rubric scores" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const {
      assessmentId,
      studentId,
      rubricId,
      criterionId,
      level,
      pointsEarned,
      pointsPossible,
      assessedBy,
      notes,
    } = body ?? {};

    if (!studentId) {
      return NextResponse.json(
        { error: "studentId is required" },
        { status: 400 },
      );
    }
    if (!level || !["EE", "ME", "AE", "BE"].includes(level)) {
      return NextResponse.json(
        { error: "level must be one of EE, ME, AE, BE" },
        { status: 400 },
      );
    }

    const score = await saveRubricScore(organizationId, {
      assessmentId: assessmentId ?? null,
      studentId,
      rubricId: rubricId ?? null,
      criterionId: criterionId ?? null,
      level,
      pointsEarned,
      pointsPossible,
      assessedBy: assessedBy ?? null,
      notes: notes ?? null,
    });
    return NextResponse.json({ score }, { status: 201 });
  } catch (error) {
    console.error("POST /api/cbe-assessment/scores failed:", error);
    return NextResponse.json(
      { error: "Failed to save rubric score" },
      { status: 500 },
    );
  }
}
