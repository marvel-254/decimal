/**
 * Senior school pathways with required learning areas
 * GET : Returns each pathway (STEM/Arts/Social Sciences) with its
 *        senior-secondary learning areas (curriculum_level grade >= 10)
 */
import { NextRequest, NextResponse } from "next/server";
import { getSeniorSchoolPathwaysWithAreas } from "@/services/curriculumService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const pathways = await getSeniorSchoolPathwaysWithAreas(organizationId);
    return NextResponse.json({ pathways });
  } catch (error) {
    console.error("GET /api/curriculum/senior-pathways failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch senior school pathways" },
      { status: 500 },
    );
  }
}
