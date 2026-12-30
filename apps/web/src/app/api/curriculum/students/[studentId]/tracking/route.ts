/**
 * Student curriculum tracking API routes
 * GET : Get a student's curriculum mode + pathway (8-4-4 / CBE / DUAL)
 * POST: Set or update a student's curriculum tracking record
 */
import { NextRequest, NextResponse } from "next/server";
import {
  getStudentCurriculumTracking,
  upsertStudentCurriculumTracking,
} from "@/services/curriculumService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ studentId: string }> },
) {
  try {
    const organizationId = orgIdFrom(req);
    const { studentId } = await params;
    const tracking = await getStudentCurriculumTracking(organizationId, studentId);
    return NextResponse.json({ tracking });
  } catch (error) {
    console.error("GET /api/curriculum/students/[id]/tracking failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch student curriculum tracking" },
      { status: 500 },
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ studentId: string }> },
) {
  try {
    const organizationId = orgIdFrom(req);
    const { studentId } = await params;
    const body = await req.json();
    const { curriculumMode, pathwayCode } = body;

    if (!curriculumMode) {
      return NextResponse.json(
        { error: "curriculumMode is required (8-4-4 | CBE | DUAL)" },
        { status: 400 },
      );
    }

    const tracking = await upsertStudentCurriculumTracking(organizationId, {
      studentId,
      curriculumMode,
      pathwayCode: pathwayCode ?? null,
    });
    return NextResponse.json({ tracking }, { status: 201 });
  } catch (error) {
    console.error("POST /api/curriculum/students/[id]/tracking failed:", error);
    return NextResponse.json(
      { error: "Failed to set student curriculum tracking" },
      { status: 500 },
    );
  }
}
