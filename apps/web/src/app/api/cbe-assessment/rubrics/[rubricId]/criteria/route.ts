/**
 * CBE Assessment API — Rubric criteria.
 *   GET  : list criteria for a rubric
 *   POST : create a criterion
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listCriteria,
  createCriterion,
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
    const criteria = await listCriteria(rubricId);
    return NextResponse.json({ criteria }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cbe-assessment/rubrics/[id]/criteria failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch criteria" },
      { status: 500 },
    );
  }
}

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ rubricId: string }> },
) {
  try {
    const { rubricId } = await ctx.params;
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const {
      criterion,
      weight,
      descriptionEe,
      descriptionMe,
      descriptionAe,
      descriptionBe,
      sortOrder,
    } = body ?? {};

    if (!criterion) {
      return NextResponse.json(
        { error: "criterion is required" },
        { status: 400 },
      );
    }

    const criterionRow = await createCriterion({
      rubricId,
      criterion,
      weight,
      descriptionEe: descriptionEe ?? null,
      descriptionMe: descriptionMe ?? null,
      descriptionAe: descriptionAe ?? null,
      descriptionBe: descriptionBe ?? null,
      sortOrder,
    });
    return NextResponse.json({ criterion: criterionRow }, { status: 201 });
  } catch (error) {
    console.error("POST /api/cbe-assessment/rubrics/[id]/criteria failed:", error);
    return NextResponse.json(
      { error: "Failed to create criterion" },
      { status: 500 },
    );
  }
}
