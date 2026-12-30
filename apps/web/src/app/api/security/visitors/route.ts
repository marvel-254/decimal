/**
 * Visitor management API routes
 * GET  : List visitors (optional ?status= filter)
 * POST : Create a visitor record (status defaults to PENDING)
 */
import { NextRequest, NextResponse } from "next/server";
import { getVisitors, addVisitor } from "@/services/securityService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const status = req.nextUrl.searchParams.get("status") as
      | "PENDING"
      | "APPROVED"
      | "CHECKED_IN"
      | "CHECKED_OUT"
      | "REJECTED"
      | undefined;
    const visitors = await getVisitors(organizationId, status);
    return NextResponse.json({ visitors });
  } catch (error) {
    console.error("GET /api/security/visitors failed:", error);
    return NextResponse.json({ error: "Failed to list visitors" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { name, phone, email, idNumber, purpose, hostId, hostName, notes } =
      body as {
        name?: string;
        phone?: string | null;
        email?: string | null;
        idNumber?: string | null;
        purpose?: string | null;
        hostId?: string | null;
        hostName?: string | null;
        notes?: string | null;
      };
    if (!name) {
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    }
    const visitor = await addVisitor(organizationId, {
      name,
      phone: phone ?? null,
      email: email ?? null,
      idNumber: idNumber ?? null,
      purpose: purpose ?? null,
      hostId: hostId ?? null,
      hostName: hostName ?? null,
      notes: notes ?? null,
    });
    return NextResponse.json({ visitor }, { status: 201 });
  } catch (error) {
    console.error("POST /api/security/visitors failed:", error);
    return NextResponse.json({ error: "Failed to create visitor" }, { status: 500 });
  }
}
