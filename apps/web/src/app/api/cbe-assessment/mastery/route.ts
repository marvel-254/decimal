/**
 * CBE Assessment API — Strand-based mastery tracking.
 *   GET  : list strand mastery records (optionally by student/strand/grade)
 *   POST : recompute strand mastery for a student
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listStrandMastery,
  recomputeStrandMastery,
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
    const mastery = await listStrandMastery(organizationId, {
      studentId: params.get("studentId") || undefined,
      strand: params.get("strand") || undefined,
      grade: params.get("grade") || undefined,
    });
    return NextResponse.json({ mastery }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cbe-assessment/mastery failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch strand mastery" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { studentId } = body ?? {};

    if (!studentId) {
      return NextResponse.json(
        { error: "studentId is required" },
        { status: 400 },
      );
    }

    const mastery = await recomputeStrandMastery(organizationId, studentId);
    return NextResponse.json({ mastery }, { status: 200 });
  } catch (error) {
    console.error("POST /api/cbe-assessment/mastery failed:", error);
    return NextResponse.json(
      { error: "Failed to recompute strand mastery" },
      { status: 500 },
    );
  }
}
