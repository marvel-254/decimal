/**
 * CBE Assessment API — Rubrics.
 *   GET  : list rubrics for the organization
 *   POST : create a rubric
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listRubrics,
  createRubric,
  type CbeRubric,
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
    const rubrics = await listRubrics(organizationId);
    return NextResponse.json({ rubrics }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cbe-assessment/rubrics failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch rubrics" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const {
      name,
      learningAreaId,
      strand,
      grade,
      description,
      isDefault,
    } = body ?? {};

    if (!name) {
      return NextResponse.json(
        { error: "name is required" },
        { status: 400 },
      );
    }

    const rubric = await createRubric(organizationId, {
      name,
      learningAreaId: learningAreaId ?? null,
      strand: strand ?? null,
      grade: grade ?? null,
      description: description ?? null,
      isDefault: Boolean(isDefault),
    });
    return NextResponse.json({ rubric }, { status: 201 });
  } catch (error) {
    console.error("POST /api/cbe-assessment/rubrics failed:", error);
    return NextResponse.json(
      { error: "Failed to create rubric" },
      { status: 500 },
    );
  }
}
