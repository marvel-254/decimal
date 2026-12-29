/**
 * Single staff/teacher API route
 * GET: Get staff by ID
 * PATCH: Update staff
 * DELETE: Delete staff
 */
import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";

const databaseUrl = process.env.DATABASE_URL;
const db = neon(databaseUrl!);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const staffResult = await db`
      SELECT 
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
      WHERE s.id = ${id}
    `;

    if (staffResult.length === 0) {
      return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
    }

    // Get qualified subjects
    const subjects = await db`
      SELECT subject_name FROM staff_subjects WHERE staff_id = ${id}
    `;

    return NextResponse.json({
      ...staffResult[0],
      qualifiedSubjects: subjects.map((s: any) => s.subject_name),
    });
  } catch (error) {
    console.error("GET /api/staff/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();

    const allowedFields: Record<string, string> = {
      firstName: "first_name",
      lastName: "last_name",
      email: "email",
      phone: "phone",
      role: "role",
      status: "status",
      gender: "gender",
      hireDate: "hire_date",
      salary: "salary",
      idNumber: "id_number",
      nextOfKin: "next_of_kin",
      nextOfKinPhone: "next_of_kin_phone",
    };

    const updates: string[] = [];
    const values: any[] = [];

    for (const [key, value] of Object.entries(body)) {
      if (key in allowedFields) {
        updates.push(`${allowedFields[key]} = $${updates.length + 1}`);
        values.push(value);
      }
    }

    // Handle qualified subjects
    if (body.qualifiedSubjects !== undefined) {
      await db`
        DELETE FROM staff_subjects WHERE staff_id = ${id}
      `;
      
      for (const subject of body.qualifiedSubjects) {
        await db`
          INSERT INTO staff_subjects (staff_id, subject_name)
          VALUES (${id}, ${subject})
        `;
      }
    }

    if (updates.length === 0 && body.qualifiedSubjects === undefined) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    // Dynamic SET clause: must use db.query(text, params) — the neon
    // tagged-template form binds the SET fragment as a single value instead
    // of SQL text. Guard against an empty SET when only subjects changed.
    let result: any;
    if (updates.length > 0) {
      values.push(id);
      result = await db.query(
        `UPDATE staff 
        SET ${updates.join(", ")}
        WHERE id = $${updates.length + 1}
        RETURNING id, first_name as "firstName", last_name as "lastName", email, phone, role, status, gender, hire_date as "hireDate", salary, id_number as "idNumber", next_of_kin as "nextOfKin", next_of_kin_phone as "nextOfKinPhone", created_at as "createdAt"`,
        values,
      );
    } else {
      const existing = await db`
        SELECT id, first_name as "firstName", last_name as "lastName", email, phone, role, status, gender, hire_date as "hireDate", salary, id_number as "idNumber", next_of_kin as "nextOfKin", next_of_kin_phone as "nextOfKinPhone", created_at as "createdAt"
        FROM staff WHERE id = ${id}
      `;
      if (existing.length === 0) {
        return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
      }
      result = existing[0] as any[];
    }

    // result is an array row from UPDATE ... RETURNING, or a single object.
    if (!result || (Array.isArray(result) ? result.length === 0 : false)) {
      return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
    }

    const row = Array.isArray(result) ? result[0] : result;

    const subjects = await db`
      SELECT subject_name FROM staff_subjects WHERE staff_id = ${id}
    `;

    return NextResponse.json({
      ...row,
      qualifiedSubjects: subjects.map((s: any) => s.subject_name),
    });
  } catch (error) {
    console.error("PATCH /api/staff/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Delete associated subjects first
    await db`
      DELETE FROM staff_subjects WHERE staff_id = ${id}
    `;

    // Delete staff member
    const result = await db`
      DELETE FROM staff WHERE id = ${id}
      RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Staff member deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/staff/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}