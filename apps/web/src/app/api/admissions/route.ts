/**
 * Admissions API routes
 * GET : Admission applications
 */
import { NextRequest, NextResponse } from "next/server";
import { getAdmissionApplications } from "@/services/admissionsService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const applications = await getAdmissionApplications(organizationId);
    return NextResponse.json({ applications });
  } catch (error) {
    console.error("GET /api/admissions failed:", error);
    return NextResponse.json({ error: "Failed to fetch admission applications" }, { status: 500 });
  }
}
