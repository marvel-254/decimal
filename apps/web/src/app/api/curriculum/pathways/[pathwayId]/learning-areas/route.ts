/**
 * Pathway learning areas API routes
 * GET : List learning areas assigned to a pathway
 * POST: Assign or upsert a learning area to a pathway
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listPathwayLearningAreas,
  upsertPathwayLearningArea,
} from "@/services/curriculumService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ pathwayId: string }> },
) {
  try {
    const organizationId = orgIdFrom(req);
    const { pathwayId } = await params;
    const areas = await listPathwayLearningAreas(organizationId, pathwayId);
    return NextResponse.json({ pathwayLearningAreas: areas });
  } catch (error) {
    console.error("GET /api/curriculum/pathways/[id]/learning-areas failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch pathway learning areas" },
      { status: 500 },
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ pathwayId: string }> },
) {
  try {
    const organizationId = orgIdFrom(req);
    const { pathwayId } = await params;
    const body = await req.json();
    const { id, curriculumLevelId, learningAreaId, isCompulsory } = body;

    if (!curriculumLevelId || !learningAreaId) {
      return NextResponse.json(
        { error: "curriculumLevelId and learningAreaId are required" },
        { status: 400 },
      );
    }

    const mapping = await upsertPathwayLearningArea(organizationId, {
      id,
      pathwayId,
      curriculumLevelId,
      learningAreaId,
      isCompulsory: isCompulsory ?? true,
    });
    return NextResponse.json({ pathwayLearningArea: mapping }, { status: 201 });
  } catch (error) {
    console.error("POST /api/curriculum/pathways/[id]/learning-areas failed:", error);
    return NextResponse.json(
      { error: "Failed to assign learning area to pathway" },
      { status: 500 },
    );
  }
}
