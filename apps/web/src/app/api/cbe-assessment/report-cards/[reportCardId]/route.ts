/**
 * CBE Assessment API — Delete a report card by ID.
 *   DELETE : delete a report card
 */
import { NextRequest, NextResponse } from "next/server";
import { deleteReportCard } from "@/lib/cbe-assessment";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ reportCardId: string }> },
) {
  try {
    const { reportCardId } = await ctx.params;
    const organizationId = orgIdFrom(req);
    const ok = await deleteReportCard(organizationId, reportCardId);
    if (!ok) {
      return NextResponse.json({ error: "Report card not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/cbe-assessment/report-cards/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to delete report card" },
      { status: 500 },
    );
  }
}
