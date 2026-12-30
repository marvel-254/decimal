/**
 * Biometric gate access log API routes
 * GET  : List access logs (optional ?personType= filter)
 * POST : Log a biometric access event
 */
import { NextRequest, NextResponse } from "next/server";
import { getBiometricAccessLogs, recordBiometricAccess } from "@/services/securityService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const personType = req.nextUrl.searchParams.get("personType") as
      | "STUDENT"
      | "STAFF"
      | "VISITOR"
      | undefined;
    const logs = await getBiometricAccessLogs(organizationId, personType);
    return NextResponse.json({ logs });
  } catch (error) {
    console.error("GET /api/security/biometric failed:", error);
    return NextResponse.json({ error: "Failed to list biometric logs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { personType, personId, personName, eventType, gateName, verified } =
      body as {
        personType?: string;
        personId?: string;
        personName?: string | null;
        eventType?: "ENTRY" | "EXIT" | "DENIED";
        gateName?: string | null;
        verified?: boolean;
      };
    if (!personType || !personId) {
      return NextResponse.json(
        { error: "personType and personId are required" },
        { status: 400 },
      );
    }
    const log = await recordBiometricAccess(organizationId, {
      personType,
      personId,
      personName: personName ?? null,
      eventType: eventType ?? "ENTRY",
      gateName: gateName ?? null,
      verified: verified ?? true,
    });
    return NextResponse.json({ log }, { status: 201 });
  } catch (error) {
    console.error("POST /api/security/biometric failed:", error);
    return NextResponse.json({ error: "Failed to log biometric access" }, { status: 500 });
  }
}
