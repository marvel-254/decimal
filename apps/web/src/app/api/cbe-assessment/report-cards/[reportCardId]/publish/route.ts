/**
 * CBE Assessment API — Publish a report card.
 *   POST : publish a report card
 */
import { NextRequest, NextResponse } from "next/server";
import { publishReportCard } from "@/lib/cbe-assessment";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ reportCardId: string }> },
) {
  try {
    const { reportCardId } = await ctx.params;
    const organizationId = orgIdFrom(req);
    const card = await publishReportCard(organizationId, reportCardId);
    if (!card) {
      return NextResponse.json({ error: "Report card not found" }, { status: 404 });
    }
    return NextResponse.json({ reportCard: card }, { status: 200 });
  } catch (error) {
    console.error("POST /api/cbe-assessment/report-cards/[id]/publish failed:", error);
    return NextResponse.json(
      { error: "Failed to publish report card" },
      { status: 500 },
    );
  }
}
