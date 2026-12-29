/**
 * Communication API routes
 * GET : Announcements
 */
import { NextRequest, NextResponse } from "next/server";
import { getAnnouncements } from "@/services/communicationService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const announcements = await getAnnouncements(organizationId);
    return NextResponse.json({ announcements });
  } catch (error) {
    console.error("GET /api/communication failed:", error);
    return NextResponse.json({ error: "Failed to fetch announcements" }, { status: 500 });
  }
}
