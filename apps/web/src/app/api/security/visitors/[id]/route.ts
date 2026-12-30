/**
 * Visitor status update API route
 * PATCH /api/security/visitors/[id] — check-in/check-out/approve/reject
 */
import { NextRequest, NextResponse } from "next/server";
import { setVisitorStatus } from "@/services/securityService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const organizationId = orgIdFrom(req);
    const { id } = await params;
    const body = await req.json();
    const { status, checkIn, checkOut, approvedBy } = body as {
      status?: "PENDING" | "APPROVED" | "CHECKED_IN" | "CHECKED_OUT" | "REJECTED";
      checkIn?: boolean;
      checkOut?: boolean;
      approvedBy?: string | null;
    };
    if (!status) {
      return NextResponse.json({ error: "status is required" }, { status: 400 });
    }
    const visitor = await setVisitorStatus(id, organizationId, status, {
      checkIn,
      checkOut,
      approvedBy: approvedBy ?? null,
    });
    if (!visitor) {
      return NextResponse.json({ error: "Visitor not found" }, { status: 404 });
    }
    return NextResponse.json({ visitor });
  } catch (error) {
    console.error("PATCH /api/security/visitors/[id] failed:", error);
    return NextResponse.json({ error: "Failed to update visitor" }, { status: 500 });
  }
}
