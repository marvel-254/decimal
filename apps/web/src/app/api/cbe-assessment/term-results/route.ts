/**
 * CBE Assessment API — Weighted term results.
 *   GET  : list term results (optionally by student/grade/term)
 *   POST : compute term results for a student
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listTermResults,
  computeTermResults,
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
    const results = await listTermResults(organizationId, {
      studentId: params.get("studentId") || undefined,
      grade: params.get("grade") || undefined,
      term: params.get("term") || undefined,
    });
    return NextResponse.json({ termResults: results }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cbe-assessment/term-results failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch term results" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { studentId, term } = body ?? {};

    if (!studentId) {
      return NextResponse.json(
        { error: "studentId is required" },
        { status: 400 },
      );
    }
    if (!term) {
      return NextResponse.json(
        { error: "term is required" },
        { status: 400 },
      );
    }

    const results = await computeTermResults(organizationId, studentId, term);
    return NextResponse.json({ termResults: results }, { status: 200 });
  } catch (error) {
    console.error("POST /api/cbe-assessment/term-results failed:", error);
    return NextResponse.json(
      { error: "Failed to compute term results" },
      { status: 500 },
    );
  }
}
