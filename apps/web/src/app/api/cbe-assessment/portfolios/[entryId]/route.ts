/**
 * CBE Assessment API — Portfolio entry by ID.
 *   PATCH  : update a portfolio entry
 *   DELETE : delete a portfolio entry
 */
import { NextRequest, NextResponse } from "next/server";
import {
  updatePortfolioEntry,
  deletePortfolioEntry,
} from "@/lib/cbe-assessment";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ entryId: string }> },
) {
  try {
    const { entryId } = await ctx.params;
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const entry = await updatePortfolioEntry(organizationId, entryId, {
      title: body.title,
      description: body.description ?? null,
      learningAreaId: body.learningAreaId ?? null,
      strand: body.strand ?? null,
      grade: body.grade ?? null,
      term: body.term ?? null,
      evidenceType: body.evidenceType ?? null,
      evidenceUrl: body.evidenceUrl ?? null,
      reflection: body.reflection ?? null,
      rubricLevel: body.rubricLevel ?? null,
      assessedBy: body.assessedBy ?? null,
      isPublished: body.isPublished,
    });
    if (!entry) {
      return NextResponse.json({ error: "Portfolio entry not found" }, { status: 404 });
    }
    return NextResponse.json({ entry }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/cbe-assessment/portfolios/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to update portfolio entry" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ entryId: string }> },
) {
  try {
    const { entryId } = await ctx.params;
    const organizationId = orgIdFrom(req);
    const ok = await deletePortfolioEntry(organizationId, entryId);
    if (!ok) {
      return NextResponse.json(
        { error: "Portfolio entry not found" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/cbe-assessment/portfolios/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to delete portfolio entry" },
      { status: 500 },
    );
  }
}
