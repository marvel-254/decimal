/**
 * Student statistics API route
 * GET: Get student statistics
 */
import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

const databaseUrl = process.env.DATABASE_URL;
const db = neon(databaseUrl!);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  const session = getSession(req);
  return session?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const stats = await db`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'active') as "totalActive",
        COUNT(*) FILTER (WHERE status = 'inactive') as "totalInactive",
        COUNT(*) FILTER (WHERE status = 'alumni') as "totalAlumni",
        AVG(attendance_percent) as "avgAttendance",
        COALESCE(SUM(fee_balance), 0) as "outstandingFees"
      FROM students
      WHERE organization_id = ${organizationId}
    `;

    const result = stats[0] as any;

    return NextResponse.json({
      totalActive: Number(result.totalActive || 0),
      totalInactive: Number(result.totalInactive || 0),
      totalAlumni: Number(result.totalAlumni || 0),
      avgAttendance: Math.round(Number(result.avgAttendance || 0)),
      outstandingFees: Number(result.outstandingFees || 0),
    });
  } catch (error) {
    console.error("GET /api/students/stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}