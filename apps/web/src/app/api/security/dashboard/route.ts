/**
 * Campus security dashboard API route
 * GET /api/security/dashboard
 */
import { NextRequest, NextResponse } from "next/server";
import { getCampusSecurityDashboard } from "@/services/securityService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const dashboard = await getCampusSecurityDashboard(organizationId);
    return NextResponse.json({ dashboard });
  } catch (error) {
    console.error("GET /api/security/dashboard failed:", error);
    return NextResponse.json({ error: "Failed to load security dashboard" }, { status: 500 });
  }
}
