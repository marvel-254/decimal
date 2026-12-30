/**
 * Schemes of work API routes
 * GET : List schemes of work (filters: teacherId, grade, term, year)
 * POST: Create or upsert a scheme of work
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listSchemesOfWork,
  upsertSchemeOfWork,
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
    const term = req.nextUrl.searchParams.get("term") || undefined;
    const year = req.nextUrl.searchParams.get("year");
    const options = {
      teacherId,
      grade,
      term,
      year: year ? Number(year) : undefined,
    };
    const schemes = await listSchemesOfWork(organizationId, options);
    return NextResponse.json({ schemesOfWork: schemes });
  } catch (error) {
    console.error("GET /api/timetable/schemes-of-work failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch schemes of work" },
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
      teacherId,
      learningAreaId,
      grade,
      strand,
      term,
      year,
      weekNumber,
      title,
      topic,
      objectives,
      references,
    } = body;

    if (!grade || !term || !title) {
      return NextResponse.json(
        { error: "grade, term, and title are required" },
        { status: 400 },
      );
    }

    const scheme = await upsertSchemeOfWork(organizationId, {
      id,
      teacherId: teacherId ?? null,
      learningAreaId: learningAreaId ?? null,
      grade,
      strand: strand ?? null,
      term,
      year: year ? Number(year) : undefined,
      weekNumber: weekNumber ? Number(weekNumber) : undefined,
      title,
      topic: topic ?? null,
      objectives: objectives ?? null,
      references: references ?? null,
    });
    return NextResponse.json({ schemeOfWork: scheme }, { status: 201 });
  } catch (error) {
    console.error("POST /api/timetable/schemes-of-work failed:", error);
    return NextResponse.json(
      { error: "Failed to create scheme of work" },
      { status: 500 },
    );
  }
}
