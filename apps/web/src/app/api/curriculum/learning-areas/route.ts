/**
 * Learning areas API routes
 * GET : List learning areas (filters: grade, strand)
 * POST: Create or upsert a learning area
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listLearningAreas,
  upsertLearningArea,
} from "@/services/curriculumService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const grade = req.nextUrl.searchParams.get("grade") || undefined;
    const strand = req.nextUrl.searchParams.get("strand") || undefined;
    const areas = await listLearningAreas(organizationId, { grade, strand });
    return NextResponse.json({ learningAreas: areas });
  } catch (error) {
    console.error("GET /api/curriculum/learning-areas failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch learning areas" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { id, name, grade, strand, curriculumLevelId, subjectType } = body;

    if (!name) {
      return NextResponse.json(
        { error: "name is required" },
        { status: 400 },
      );
    }

    const area = await upsertLearningArea(organizationId, {
      id,
      name,
      grade: grade ?? null,
      strand: strand ?? null,
      curriculumLevelId: curriculumLevelId ?? null,
      subjectType: subjectType ?? null,
    });
    return NextResponse.json({ learningArea: area }, { status: 201 });
  } catch (error) {
    console.error("POST /api/curriculum/learning-areas failed:", error);
    return NextResponse.json(
      { error: "Failed to create learning area" },
      { status: 500 },
    );
  }
}
