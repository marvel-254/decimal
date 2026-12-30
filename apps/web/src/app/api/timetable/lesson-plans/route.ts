/**
 * Lesson plans API routes
 * GET : List lesson plans (filters: teacherId, grade, lessonDate, status)
 * POST: Create or upsert a lesson plan
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listLessonPlans,
  upsertLessonPlan,
} from "@/services/timetableEnhancementsService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const teacherId = req.nextUrl.searchParams.get("teacherId") || undefined;
    const grade = req.nextUrl.searchParams.get("grade") || undefined;
    const lessonDate = req.nextUrl.searchParams.get("lessonDate") || undefined;
    const status = req.nextUrl.searchParams.get("status") || undefined;
    const options = { teacherId, grade, lessonDate, status };
    const plans = await listLessonPlans(organizationId, options);
    return NextResponse.json({ lessonPlans: plans });
  } catch (error) {
    console.error("GET /api/timetable/lesson-plans failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch lesson plans" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const {
      id,
      schemeOfWorkId,
      teacherId,
      learningAreaId,
      grade,
      strand,
      lessonDate,
      period,
      topic,
      objectives,
      learningActivities,
      resources,
      assessment,
      status,
    } = body;

    if (!grade || !topic) {
      return NextResponse.json(
        { error: "grade and topic are required" },
        { status: 400 },
      );
    }

    const plan = await upsertLessonPlan(organizationId, {
      id,
      schemeOfWorkId: schemeOfWorkId ?? null,
      teacherId: teacherId ?? null,
      learningAreaId: learningAreaId ?? null,
      grade,
      strand: strand ?? null,
      lessonDate: lessonDate ?? undefined,
      period: period ?? null,
      topic,
      objectives: objectives ?? null,
      learningActivities: learningActivities ?? null,
      resources: resources ?? null,
      assessment: assessment ?? null,
      status: status ?? "planned",
    });
    return NextResponse.json({ lessonPlan: plan }, { status: 201 });
  } catch (error) {
    console.error("POST /api/timetable/lesson-plans failed:", error);
    return NextResponse.json(
      { error: "Failed to create lesson plan" },
      { status: 500 },
    );
  }
}
