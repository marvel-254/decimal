import { db, query } from "@/lib/db";
import { DEMO_ORG_ID, getSession } from "@/lib/session";
import { NextRequest } from "next/server";

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";

export interface AttendanceRecord {
  id: string;
  studentId: string;
  admissionNumber: string;
  studentName: string;
  grade: string;
  class_name: string;
  date: string;
  status: AttendanceStatus;
  mark_type: string;
  attendance_percentage: number;
  notes: string | null;
}

export interface ClassRegisterRow {
  class_name: string;
  present: number;
  total: number;
  marked: boolean;
}

export interface AttendanceStats {
  present: number;
  absent: number;
  late: number;
  total: number;
  rate: number;
}

function orgIdFrom(req?: NextRequest): string {
  if (!req) return DEMO_ORG_ID;
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function getAttendance(
  orgId: string,
  date?: string,
  markType?: string,
): Promise<{ records: AttendanceRecord[] }> {
  const rows = await query<AttendanceRecord>`
    SELECT a.id,
           a.student_id AS "studentId",
           s.admission_number AS "admissionNumber",
           COALESCE(s.first_name || ' ' || s.last_name, '') AS "studentName",
           s.grade,
           a.class_name,
           a.date::text AS date,
           a.status,
           a.mark_type,
           a.attendance_percentage,
           a.notes
      FROM attendance_records a
      LEFT JOIN students s ON s.id = a.student_id
     WHERE a.organization_id = ${orgId}
     ${date ? db.unsafe(`AND a.date = ${date}`) : db.unsafe("")}
     ${markType ? db.unsafe(`AND a.mark_type = ${markType}`) : db.unsafe("")}
     ORDER BY a.date DESC, s.last_name ASC
     LIMIT 500
  `;
  return { records: rows };
}

export async function markAttendance(
  orgId: string,
  studentId: string,
  date: string,
  status: AttendanceStatus,
  markType: string,
  notes?: string,
): Promise<AttendanceRecord> {
  const rows = await query<AttendanceRecord>`
    INSERT INTO attendance_records
       (organization_id, student_id, date, status, mark_type, notes)
    VALUES (${orgId}, ${studentId}, ${date}, ${status}, ${markType}, ${notes ?? null})
    ON CONFLICT (organization_id, student_id, date, mark_type)
    DO UPDATE SET status = EXCLUDED.status, notes = EXCLUDED.notes
    RETURNING id, attendance_percentage, notes
  `;
  return rows[0];
}

export async function getAttendanceStats(
  orgId: string,
  date?: string,
): Promise<AttendanceStats> {
  const rows = await query<{
    present: number;
    absent: number;
    late: number;
    total: number;
  }>`
    SELECT
      COUNT(*) FILTER (WHERE status = 'PRESENT')::int AS present,
      COUNT(*) FILTER (WHERE status = 'ABSENT')::int AS absent,
      COUNT(*) FILTER (WHERE status = 'LATE')::int AS late,
      COUNT(*)::int AS total
    FROM attendance_records
    WHERE organization_id = ${orgId}
    ${date ? db.unsafe(`AND date = ${date}`) : db.unsafe("")}
  `;
  const r = rows[0] ?? { present: 0, absent: 0, late: 0, total: 0 };
  return {
    ...r,
    rate: r.total > 0 ? Math.round((r.present / r.total) * 1000) / 10 : 0,
  };
}

export async function getClassRegister(
  orgId: string,
  date?: string,
): Promise<ClassRegisterRow[]> {
  const rows = await query<ClassRegisterRow>`
    SELECT class_name,
           COUNT(*) FILTER (WHERE status = 'PRESENT')::int AS present,
           COUNT(*)::int AS total,
           COUNT(*) FILTER (WHERE status <> 'ABSENT')::int = COUNT(*)::int AS marked
      FROM attendance_records
     WHERE organization_id = ${orgId}
     ${date ? db.unsafe(`AND date = ${date}`) : db.unsafe("")}
     GROUP BY class_name
     ORDER BY class_name
  `;
  return rows;
}

export async function saveAttendanceBatch(
  orgId: string,
  date: string,
  entries: Array<{ studentId: string; status: AttendanceStatus; markType: string }>,
): Promise<{ saved: number }> {
  let saved = 0;
  for (const entry of entries) {
    await db`
      INSERT INTO attendance_records
         (organization_id, student_id, date, status, mark_type)
      VALUES (${orgId}, ${entry.studentId}, ${date}, ${entry.status}, ${entry.markType})
      ON CONFLICT (organization_id, student_id, date, mark_type)
      DO UPDATE SET status = EXCLUDED.status
    `;
    saved += 1;
  }
  return { saved };
}

/* ---------- CSV export ---------- */

export async function getAttendanceCsv(
  orgId: string,
  date?: string,
): Promise<string> {
  const rows = await query<{
    studentId: string;
    admissionNumber: string;
    studentName: string;
    grade: string;
    class_name: string;
    date: string;
    status: AttendanceStatus;
    mark_type: string;
    attendance_percentage: number;
    notes: string | null;
  }>`
    SELECT s.admission_number AS "admissionNumber",
           COALESCE(s.first_name || ' ' || s.last_name, '') AS "studentName",
           s.grade,
           a.class_name,
           a.date::text AS date,
           a.status,
           a.mark_type,
           a.attendance_percentage,
           a.notes
      FROM attendance_records a
      LEFT JOIN students s ON s.id = a.student_id
     WHERE a.organization_id = ${orgId}
     ${date ? db.unsafe(`AND a.date = ${date}`) : db.unsafe("")}
     ORDER BY s.last_name ASC, s.first_name ASC
  `;

  const header = [
    "Admission No",
    "Student Name",
    "Grade",
    "Class",
    "Date",
    "Status",
    "Mark Type",
    "Attendance %",
    "Notes",
  ].join(",");

  const escapeCsv = (v: unknown): string => {
    const s = v == null ? "" : String(v);
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const body = rows
    .map((r) => [
      escapeCsv(r.admissionNumber),
      escapeCsv(r.studentName),
      escapeCsv(r.grade),
      escapeCsv(r.class_name),
      escapeCsv(r.date),
      escapeCsv(r.status),
      escapeCsv(r.mark_type),
      escapeCsv(r.attendance_percentage ?? ""),
      escapeCsv(r.notes),
    ].join(","));

  return [header, ...body].join("\n") + "\n";
}
