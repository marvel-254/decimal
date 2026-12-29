/**
 * Dashboard statistics API route
 * GET: Get dashboard overview statistics
 */
import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

const databaseUrl = process.env.DATABASE_URL;
const db = neon(databaseUrl!);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = getSession(req);
    const organizationId = session?.organizationId || DEMO_ORG_ID;

    // Parallel queries for stats
    const [
      studentStats,
      staffStats,
      timetableStats,
      attendanceStats,
      financeStats,
      recentStudents,
      recentAttendance,
    ] = await Promise.all([
      // Student stats
      db`
        SELECT 
          COUNT(*) FILTER (WHERE status = 'active') as "totalStudents",
          COUNT(*) FILTER (WHERE status = 'inactive') as "inactiveStudents",
          COALESCE(SUM(fee_balance), 0) as "outstandingFees",
          AVG(attendance_percent) as "avgAttendance"
        FROM students
        WHERE organization_id = ${organizationId}
      `,

      // Staff stats
      db`
        SELECT 
          COUNT(*) FILTER (WHERE status = 'active') as "totalTeachers"
        FROM staff
        WHERE organization_id = ${organizationId}
      `,

      // Timetable stats
      // Note: timetable_status enum is ('SOLVED','TIMEOUT','UNSOLVABLE'); there
      // is no 'draft'/'published' state, so filter ONLY on existence. Naive
      // string comparisons against the enum throw 22P02 and are removed here.
      db`
        SELECT 
          COUNT(*) as "totalTimetables"
        FROM fet_timetables
        WHERE organization_id = ${organizationId}
      `,

      // Attendance stats
      db`
        SELECT 
          COUNT(*) as "totalRecords",
          AVG(attendance_percentage) as "avgAttendance"
        FROM attendance_records
        WHERE organization_id = ${organizationId}
      `,

      // Finance stats
      db`
        SELECT 
          COUNT(*) as "totalTransactions",
          COALESCE(SUM(amount), 0) as "totalRevenue",
          COALESCE(SUM(-amount), 0) as "totalExpenses"
        FROM payment_transactions
        WHERE organization_id = ${organizationId}
      `,

      // Recent students
      db`
        SELECT 
          id, admission_number as "admissionNumber",
          first_name as "firstName", last_name as "lastName",
          grade, status
        FROM students
        WHERE organization_id = ${organizationId}
        ORDER BY created_at DESC
        LIMIT 5
      `,

      // Recent attendance
      db`
        SELECT 
          id, student_id as "studentId",
          date, attendance_percentage as "attendance"
        FROM attendance_records
        WHERE organization_id = ${organizationId}
        ORDER BY date DESC
        LIMIT 5
      `,
    ]);

    const students = studentStats[0] as any;
    const staff = staffStats[0] as any;
    const timetables = timetableStats[0] as any;
    const attendance = attendanceStats[0] as any;
    const finance = financeStats[0] as any;

    return NextResponse.json({
      organizationId,
      students: {
        total: Number(students.totalStudents || 0),
        inactive: Number(students.inactiveStudents || 0),
        avgAttendance: Math.round(Number(students.avgAttendance || 0)),
        outstandingFees: Number(students.outstandingFees || 0),
      },
      staff: {
        total: Number(staff.totalTeachers || 0),
      },
      timetables: {
        total: Number(timetables.totalTimetables || 0),
        draft: 0, // timetable_status enum has no 'draft' state
        published: 0, // timetable_status enum has no 'published' state
      },
      attendance: {
        totalRecords: Number(attendance.totalRecords || 0),
        avgAttendance: Math.round(Number(attendance.avgAttendance || 0)),
      },
      finance: {
        totalTransactions: Number(finance.totalTransactions || 0),
        totalRevenue: Number(finance.totalRevenue || 0),
        totalExpenses: Number(finance.totalExpenses || 0),
        netRevenue: Number(finance.totalRevenue || 0) - Number(finance.totalExpenses || 0),
      },
      recentActivity: {
        recentStudents: recentStudents,
        recentAttendance: recentAttendance,
      },
    });
  } catch (error) {
    console.error("GET /api/dashboard/stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}