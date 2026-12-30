/**
 * Curriculum pathways API routes
 * GET : List active senior school pathways (STEM / Arts / Social Sciences)
 * POST: Create or upsert a pathway
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listCurriculumPathways,
  upsertCurriculumPathway,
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
    const pathways = await listCurriculumPathways(organizationId);
    return NextResponse.json({ pathways });
  } catch (error) {
    console.error("GET /api/curriculum/pathways failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch curriculum pathways" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { id, code, name, description, active } = body;

    if (!code || !name) {
      return NextResponse.json(
        { error: "code and name are required" },
        { status: 400 },
      );
    }

    const pathway = await upsertCurriculumPathway(organizationId, {
      id,
      code,
      name,
      description: description ?? null,
      active: active ?? true,
    });
    return NextResponse.json({ pathway }, { status: 201 });
  } catch (error) {
    console.error("POST /api/curriculum/pathways failed:", error);
    return NextResponse.json(
      { error: "Failed to create curriculum pathway" },
      { status: 500 },
    );
  }
}
