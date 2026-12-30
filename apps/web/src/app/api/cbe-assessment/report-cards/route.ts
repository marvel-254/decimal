/**
 * CBE Assessment API — Report cards.
 *   GET   : list report cards (optionally by student/grade/term/status)
 *   POST  : generate a report card for a student
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listReportCards,
  generateReportCard,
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
    const cards = await listReportCards(organizationId, {
      studentId: params.get("studentId") || undefined,
      grade: params.get("grade") || undefined,
      term: params.get("term") || undefined,
      status: params.get("status") || undefined,
    });
    return NextResponse.json({ reportCards: cards }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cbe-assessment/report-cards failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch report cards" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { studentId, grade, term, generatedBy, comments } = body ?? {};

    if (!studentId) {
      return NextResponse.json(
        { error: "studentId is required" },
        { status: 400 },
      );
    }
    if (!grade) {
      return NextResponse.json({ error: "grade is required" }, { status: 400 });
    }
    if (!term) {
      return NextResponse.json({ error: "term is required" }, { status: 400 });
    }

    const card = await generateReportCard(organizationId, {
      studentId,
      grade,
      term,
      generatedBy: generatedBy ?? null,
      comments: comments ?? null,
    });
    return NextResponse.json({ reportCard: card }, { status: 201 });
  } catch (error) {
    console.error("POST /api/cbe-assessment/report-cards failed:", error);
    return NextResponse.json(
      { error: "Failed to generate report card" },
      { status: 500 },
    );
  }
}
