/**
 * Student management API routes
 * GET: List students with filters
 * POST: Create new student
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
    const searchParams = req.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const grade = searchParams.get("grade") || "";
    const status = searchParams.get("status") || "";
    const pathway = searchParams.get("pathway") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = (page - 1) * limit;

    // Build WHERE clause
    const conditions: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    conditions.push(`s.organization_id = $${paramCount++}`);
    values.push(organizationId);

    if (search) {
      conditions.push(`(s.first_name ILIKE $${paramCount++} OR s.last_name ILIKE $${paramCount++} OR s.admission_number ILIKE $${paramCount++})`);
      values.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (grade) {
      conditions.push(`s.grade = $${paramCount++}`);
      values.push(grade);
    }

    if (status && status !== "all") {
      conditions.push(`s.status = $${paramCount++}`);
      values.push(status);
    }

    if (pathway) {
      conditions.push(`s.pathway = $${paramCount++}`);
      values.push(pathway);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    // Get total count
    const countResult = await db.query(
      `SELECT COUNT(*)::int as count FROM students s ${whereClause}`,
      values,
    );
    const total = countResult[0]?.count || 0;

    // Get students (bind limit/offset as $N after the WHERE values)
    const listParams = [...values, limit, offset];
    const students = await db.query(
      `SELECT 
        s.id,
        s.admission_number as "admissionNumber",
        s.first_name as "firstName",
        s.last_name as "lastName",
        s.grade,
        s.stream,
        s.status,
        s.gender,
        s.guardian_name as "guardian",
        s.guardian_phone as "guardianPhone",
        s.attendance_percent as "attendance",
        s.fee_balance as "feeBalance",
        s.pathway,
        s.upi,
        s.lan,
        s.created_at as "createdAt"
      FROM students s
      ${whereClause}
      ORDER BY s.admission_number
      LIMIT $${values.length + 1} OFFSET $${values.length + 2}
    `,
      listParams,
    );

    return NextResponse.json({
      students: students.map((s: any) => ({
        ...s,
        feeBalance: parseFloat(s.feeBalance || 0),
        attendance: parseFloat(s.attendance || 0),
      })),
      total,
      page,
      totalCount: total,
    });
  } catch (error) {
    console.error("GET /api/students error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();

    const {
      admissionNumber,
      firstName,
      lastName,
      grade,
      stream,
      status = "active",
      gender,
      guardianName,
      guardianPhone,
      feeBalance = 0,
      pathway,
      attendancePercent = 0,
      upi,
      lan,
    } = body;

    // Validate required fields
    if (!firstName || !lastName || !grade || !admissionNumber) {
      return NextResponse.json(
        { error: "First name, last name, grade, and admission number are required" },
        { status: 400 }
      );
    }

    const result = await db`
      INSERT INTO students (
        organization_id,
        admission_number,
        first_name,
        last_name,
        grade,
        stream,
        status,
        gender,
        guardian_name,
        guardian_phone,
        fee_balance,
        pathway,
        attendance_percent,
        upi,
        lan
      )
      VALUES (
        ${organizationId},
        ${admissionNumber},
        ${firstName},
        ${lastName},
        ${grade},
        ${stream || null},
        ${status},
        ${gender || null},
        ${guardianName || null},
        ${guardianPhone || null},
        ${feeBalance},
        ${pathway || null},
        ${attendancePercent},
        ${upi || null},
        ${lan || null}
      )
      RETURNING id, admission_number as "admissionNumber", first_name as "firstName", 
                last_name as "lastName", grade, stream, status, gender, 
                guardian_name as "guardian", guardian_phone as "guardianPhone", 
                fee_balance as "feeBalance", pathway, attendance_percent as "attendance",
                created_at as "createdAt"
    `;

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/students error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}