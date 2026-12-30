/**
 * Attendance API routes
 * GET  : List attendance records + stats + class registers
 * POST : Save attendance batch
 */
import { NextRequest, NextResponse } from "next/server";
import {
  getAttendance,
  getAttendanceStats,
  getClassRegister,
  saveAttendanceBatch,
  getAttendanceCsv,
  type AttendanceStatus,
} from "@/services/attendanceService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const params = req.nextUrl.searchParams;
    const date = params.get("date") || undefined;
    const markType = params.get("mark_type") || undefined;
    const format = params.get("format") || undefined;

    if (format === "csv") {
      const csv = await getAttendanceCsv(organizationId, date);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="attendance-${
            date || "all"
          }.csv"`,
        },
      });
    }

    const [attendance, stats, register] = await Promise.all([
      getAttendance(organizationId, date, markType),
      getAttendanceStats(organizationId, date),
      getClassRegister(organizationId, date),
    ]);
    return NextResponse.json({ ...attendance, stats, register });
  } catch (error) {
    console.error("GET /api/attendance failed:", error);
    return NextResponse.json({ error: "Failed to fetch attendance" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { date, entries } = body as {
      date?: string;
      entries?: Array<{ studentId: string; status: AttendanceStatus; markType: string }>;
    };
    if (!date) {
      return NextResponse.json({ error: "date is required" }, { status: 400 });
    }
    if (!Array.isArray(entries) || entries.length === 0) {
      return NextResponse.json({ error: "entries must be a non-empty array" }, { status: 400 });
    }
    const result = await saveAttendanceBatch(organizationId, date, entries);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("POST /api/attendance failed:", error);
    return NextResponse.json({ error: "Failed to save attendance" }, { status: 500 });
  }
}
