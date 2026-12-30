/**
 * Curriculum levels API routes
 * GET : List active curriculum levels (2-6-3-3-3 structure)
 * POST: Create or upsert a curriculum level
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listCurriculumLevels,
  upsertCurriculumLevel,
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
    const levels = await listCurriculumLevels(organizationId);
    return NextResponse.json({ levels });
  } catch (error) {
    console.error("GET /api/curriculum/levels failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch curriculum levels" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { id, code, name, tier, gradeStart, gradeEnd, active } = body;

    if (!code || !name || !tier || gradeStart == null || gradeEnd == null) {
      return NextResponse.json(
        { error: "code, name, tier, gradeStart, and gradeEnd are required" },
        { status: 400 },
      );
    }

    const level = await upsertCurriculumLevel(organizationId, {
      id,
      code,
      name,
      tier,
      gradeStart: Number(gradeStart),
      gradeEnd: Number(gradeEnd),
      active: active ?? true,
    });
    return NextResponse.json({ level }, { status: 201 });
  } catch (error) {
    console.error("POST /api/curriculum/levels failed:", error);
    return NextResponse.json(
      { error: "Failed to create curriculum level" },
      { status: 500 },
    );
  }
}
