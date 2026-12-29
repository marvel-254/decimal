/**
 * Staff/Teacher management API routes
 * GET: List staff with filters
 * POST: Create new staff member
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
    const role = searchParams.get("role") || "";
    const status = searchParams.get("status") || "";
    const subject = searchParams.get("subject") || "";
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
      conditions.push(`(s.first_name ILIKE $${paramCount++} OR s.last_name ILIKE $${paramCount++} OR s.email ILIKE $${paramCount++} OR s.phone ILIKE $${paramCount++})`);
      values.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (role && role !== "all") {
      conditions.push(`s.role = $${paramCount++}`);
      values.push(role);
    }

    if (status && status !== "all") {
      conditions.push(`s.status = $${paramCount++}`);
      values.push(status);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    // Get total count
    const countResult = await db.query(
      `SELECT COUNT(*)::int as count FROM staff s ${whereClause}`,
      values,
    );
    const total = countResult[0]?.count || 0;

    // Get staff members (bind limit/offset after the WHERE values)
    const staff = await db.query(
      `SELECT 
        s.id,
        s.first_name as "firstName",
        s.last_name as "lastName",
        s.email,
        s.phone,
        s.role,
        s.status,
        s.gender,
        s.hire_date as "hireDate",
        s.salary,
        s.id_number as "idNumber",
        s.next_of_kin as "nextOfKin",
        s.next_of_kin_phone as "nextOfKinPhone",
        s.created_at as "createdAt"
      FROM staff s
      ${whereClause}
      ORDER BY s.last_name, s.first_name
      LIMIT $${values.length + 1} OFFSET $${values.length + 2}
    `,
      [...values, limit, offset],
    );

    // Get qualified subjects for each staff member
    const staffIds = staff.map((s: any) => s.id);
    const qualifiedSubjects: any = {};

    if (staffIds.length > 0) {
      const subjectResults = await db`
        SELECT staff_id, subject_name
        FROM staff_subjects
        WHERE staff_id = ANY(${staffIds})
      `;
      
      for (const sr of subjectResults) {
        if (!qualifiedSubjects[sr.staff_id]) {
          qualifiedSubjects[sr.staff_id] = [];
        }
        qualifiedSubjects[sr.staff_id].push(sr.subject_name);
      }
    }

    const staffWithSubjects = staff.map((s: any) => ({
      ...s,
      qualifiedSubjects: qualifiedSubjects[s.id] || [],
    }));

    return NextResponse.json({
      teachers: staffWithSubjects,
      total,
      page,
      totalCount: total,
    });
  } catch (error) {
    console.error("GET /api/staff error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();

    const {
      firstName,
      lastName,
      email,
      phone,
      role = "teacher",
      status = "active",
      gender,
      hireDate,
      salary,
      idNumber,
      nextOfKin,
      nextOfKinPhone,
      qualifiedSubjects = [],
    } = body;

    // Validate required fields
    if (!firstName || !lastName || !email) {
      return NextResponse.json(
        { error: "First name, last name, and email are required" },
        { status: 400 }
      );
    }

    // Create staff member
    const result = await db`
      INSERT INTO staff (
        organization_id,
        first_name,
        last_name,
        email,
        phone,
        role,
        status,
        gender,
        hire_date,
        salary,
        id_number,
        next_of_kin,
        next_of_kin_phone
      )
      VALUES (
        ${organizationId},
        ${firstName},
        ${lastName},
        ${email},
        ${phone || null},
        ${role},
        ${status},
        ${gender || null},
        ${hireDate || null},
        ${salary || null},
        ${idNumber || null},
        ${nextOfKin || null},
        ${nextOfKinPhone || null}
      )
      RETURNING id, first_name as "firstName", last_name as "lastName", email, phone, role, status, gender, hire_date as "hireDate", salary, id_number as "idNumber", next_of_kin as "nextOfKin", next_of_kin_phone as "nextOfKinPhone", created_at as "createdAt"
    `;

    const staff = result[0];

    // Insert qualified subjects
    if (qualifiedSubjects.length > 0) {
      for (const subject of qualifiedSubjects) {
        await db`
          INSERT INTO staff_subjects (staff_id, subject_name)
          VALUES (${staff.id}, ${subject})
        `;
      }
    }

    return NextResponse.json({ ...staff, qualifiedSubjects }, { status: 201 });
  } catch (error) {
    console.error("POST /api/staff error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}