/**
 * Security incident API routes
 * GET  : List incidents (optional ?status= filter)
 * POST : Create an incident
 * PATCH [id] : Resolve an incident
 */
import { NextRequest, NextResponse } from "next/server";
import {
  getSecurityIncidents,
  addSecurityIncident,
  closeSecurityIncident,
} from "@/services/securityService";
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
      | "OPEN"
      | "INVESTIGATING"
      | "RESOLVED"
      | "CLOSED"
      | undefined;
    const incidents = await getSecurityIncidents(organizationId, status);
    return NextResponse.json({ incidents });
  } catch (error) {
    console.error("GET /api/security/incidents failed:", error);
    return NextResponse.json(
      { error: "Failed to list security incidents" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { title, description, location, severity, reportedBy, assignedTo } =
      body as {
        title?: string;
        description?: string | null;
        location?: string | null;
        severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
        reportedBy?: string | null;
        assignedTo?: string | null;
      };
    if (!title) {
      return NextResponse.json({ error: "title is required" }, { status: 400 });
    }
    const incident = await addSecurityIncident(organizationId, {
      title,
      description: description ?? null,
      location: location ?? null,
      severity: severity ?? "MEDIUM",
      reportedBy: reportedBy ?? null,
      assignedTo: assignedTo ?? null,
    });
    return NextResponse.json({ incident }, { status: 201 });
  } catch (error) {
    console.error("POST /api/security/incidents failed:", error);
    return NextResponse.json({ error: "Failed to create incident" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { id, resolve } = body as { id?: string; resolve?: boolean };
    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }
    if (!resolve) {
      return NextResponse.json({ error: "resolve flag required" }, { status: 400 });
    }
    const incident = await closeSecurityIncident(id, organizationId);
    if (!incident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }
    return NextResponse.json({ incident });
  } catch (error) {
    console.error("PATCH /api/security/incidents/[id] failed:", error);
    return NextResponse.json({ error: "Failed to resolve incident" }, { status: 500 });
  }
}
