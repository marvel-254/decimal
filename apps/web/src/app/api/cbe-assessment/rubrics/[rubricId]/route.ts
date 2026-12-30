/**
 * CBE Assessment API — Rubric by ID.
 *   GET    : get a single rubric with its criteria
 *   PATCH  : update a rubric
 *   DELETE : delete a rubric
 */
import { NextRequest, NextResponse } from "next/server";
import {
  getRubric,
  updateRubric,
  deleteRubric,
} from "@/lib/cbe-assessment";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ rubricId: string }> },
) {
  try {
    const { rubricId } = await ctx.params;
    const organizationId = orgIdFrom(req);
    const rubric = await getRubric(organizationId, rubricId);
    if (!rubric) {
      return NextResponse.json({ error: "Rubric not found" }, { status: 404 });
    }
    return NextResponse.json({ rubric }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cbe-assessment/rubrics/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch rubric" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ rubricId: string }> },
) {
  try {
    const { rubricId } = await ctx.params;
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const rubric = await updateRubric(organizationId, rubricId, {
      name: body.name,
      learningAreaId: body.learningAreaId ?? null,
      strand: body.strand ?? null,
      grade: body.grade ?? null,
      description: body.description ?? null,
      isDefault: body.isDefault,
    });
    if (!rubric) {
      return NextResponse.json({ error: "Rubric not found" }, { status: 404 });
    }
    return NextResponse.json({ rubric }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/cbe-assessment/rubrics/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to update rubric" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ rubricId: string }> },
) {
  try {
    const { rubricId } = await ctx.params;
    const organizationId = orgIdFrom(req);
    const ok = await deleteRubric(organizationId, rubricId);
    if (!ok) {
      return NextResponse.json({ error: "Rubric not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/cbe-assessment/rubrics/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to delete rubric" },
      { status: 500 },
    );
  }
}
