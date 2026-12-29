/**
 * Single student API route
 * GET: Get student by ID
 * PATCH: Update student
 * DELETE: Delete student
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

    const student = await db`
      SELECT 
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
        s.created_at as "createdAt",
        s.updated_at as "updatedAt"
      FROM students s
      WHERE s.id = ${id}
    `;

    if (student.length === 0) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    return NextResponse.json(student[0]);
  } catch (error) {
    console.error("GET /api/students/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();

    const allowedFields: Record<string, string> = {
      admissionNumber: "admission_number",
      firstName: "first_name",
      lastName: "last_name",
      grade: "grade",
      stream: "stream",
      status: "status",
      gender: "gender",
      guardianName: "guardian_name",
      guardianPhone: "guardian_phone",
      feeBalance: "fee_balance",
      pathway: "pathway",
      attendancePercent: "attendance_percent",
      upi: "upi",
      lan: "lan",
    };

    const updates: string[] = [];
    const values: any[] = [];

    for (const [key, value] of Object.entries(body)) {
      if (key in allowedFields) {
        updates.push(`${allowedFields[key]} = $${updates.length + 1}`);
        values.push(value);
      }
    }

    if (updates.length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    values.push(id);

    // Dynamic SET clause: must use db.query(text, params) — the neon
    // tagged-template form would bind the SET fragment as a single value
    // instead of SQL text.
    const result = await db.query(
      `UPDATE students 
      SET ${updates.join(", ")}
      WHERE id = $${updates.length + 1}
      RETURNING id, admission_number as "admissionNumber", first_name as "firstName",
                last_name as "lastName", grade, stream, status, gender,
                guardian_name as "guardian", guardian_phone as "guardianPhone",
                fee_balance as "feeBalance", pathway, attendance_percent as "attendance",
                created_at as "createdAt", updated_at as "updatedAt"`,
      values,
    );

    if (result.length === 0) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("PATCH /api/students/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const result = await db`
      DELETE FROM students 
      WHERE id = ${id}
      RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Student deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/students/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}