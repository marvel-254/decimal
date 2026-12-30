/**
 * CBE Assessment API — Digital portfolios.
 *   GET  : list portfolio entries (optionally by student/strand/grade/term)
 *   POST : create a portfolio entry
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listPortfolioEntries,
  createPortfolioEntry,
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
    const params = req.nextUrl.searchParams;
    const entries = await listPortfolioEntries(organizationId, {
      studentId: params.get("studentId") || undefined,
      strand: params.get("strand") || undefined,
      grade: params.get("grade") || undefined,
      term: params.get("term") || undefined,
    });
    return NextResponse.json({ entries }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cbe-assessment/portfolios failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch portfolio entries" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const {
      studentId,
      title,
      description,
      learningAreaId,
      strand,
      grade,
      term,
      evidenceType,
      evidenceUrl,
      reflection,
      rubricLevel,
      assessedBy,
      isPublished,
    } = body ?? {};

    if (!studentId) {
      return NextResponse.json(
        { error: "studentId is required" },
        { status: 400 },
      );
    }
    if (!title) {
      return NextResponse.json(
        { error: "title is required" },
        { status: 400 },
      );
    }

    const entry = await createPortfolioEntry(organizationId, {
      studentId,
      title,
      description: description ?? null,
      learningAreaId: learningAreaId ?? null,
      strand: strand ?? null,
      grade: grade ?? null,
      term: term ?? null,
      evidenceType: evidenceType ?? null,
      evidenceUrl: evidenceUrl ?? null,
      reflection: reflection ?? null,
      rubricLevel: rubricLevel ?? null,
      assessedBy: assessedBy ?? null,
      isPublished: Boolean(isPublished),
    });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("POST /api/cbe-assessment/portfolios failed:", error);
    return NextResponse.json(
      { error: "Failed to create portfolio entry" },
      { status: 500 },
    );
  }
}
