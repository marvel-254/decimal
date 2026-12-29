/**
 * Staff statistics API route
 * GET: Get staff statistics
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
        COUNT(*) FILTER (WHERE s.status = 'active') as "totalActive",
        COUNT(*) FILTER (WHERE s.status = 'inactive') as "totalInactive",
        AVG(s.hourly_rate) as "avgHoursPerWeek",
        COUNT(DISTINCT ss.subject_name) as "subjectsCovered"
      FROM staff s
      LEFT JOIN staff_subjects ss ON ss.staff_id = s.id
      WHERE s.organization_id = ${organizationId}
    `;

    // Get distinct subjects
    const subjects = await db`
      SELECT DISTINCT subject_name FROM staff_subjects
    `;

    const result = stats[0] as any;

    return NextResponse.json({
      totalActive: Number(result.totalActive || 0),
      totalInactive: Number(result.totalInactive || 0),
      avgHoursPerWeek: Math.round(Number(result.avgHoursPerWeek || 0)),
      subjectsCovered: subjects.map((s: any) => s.subject_name),
    });
  } catch (error) {
    console.error("GET /api/staff/stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}