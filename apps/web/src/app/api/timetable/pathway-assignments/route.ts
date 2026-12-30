/**
 * Timetable pathway assignment API routes
 * GET : List senior school pathway assignments for timetables
 * POST: Assign a timetable to a senior school pathway
 */
import { NextRequest, NextResponse } from "next/server";
import {
  listTimetablePathwayAssignments,
  upsertTimetablePathwayAssignment,
} from "@/services/timetableEnhancementsService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const assignments = await listTimetablePathwayAssignments(organizationId);
    return NextResponse.json({ timetablePathwayAssignments: assignments });
  } catch (error) {
    console.error("GET /api/timetable/pathway-assignments failed:", error);
    return NextResponse.json(
      { error: "Failed to fetch timetable pathway assignments" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { id, timetableId, pathwayCode } = body;

    if (!timetableId || !pathwayCode) {
      return NextResponse.json(
        { error: "timetableId and pathwayCode are required" },
        { status: 400 },
      );
    }

    const assignment = await upsertTimetablePathwayAssignment(organizationId, {
      id,
      timetableId,
      pathwayCode,
    });
    return NextResponse.json(
      { timetablePathwayAssignment: assignment },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/timetable/pathway-assignments failed:", error);
    return NextResponse.json(
      { error: "Failed to assign timetable pathway" },
      { status: 500 },
    );
  }
}
