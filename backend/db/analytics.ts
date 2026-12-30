/**
 * Advanced analytics & dashboards backed by Neon Postgres.
 *
 * Tables (migration 007_analytics.sql): analytics_snapshots,
 * analytics_alerts.
 *
 * Computes rollups from existing domain tables (students, staff,
 * attendance_records, assessments, payment_transactions, fet_timetables,
 * invoices, maintenance_requests) and persists snapshots for dashboard
 * rendering. All queries are tenant-scoped by organization_id.
 */
import { getSql } from "./client";

const toNumber = (v: unknown): number =>
  typeof v === "string" ? Number(v) : Number(v ?? 0);

export interface AnalyticsStats {
  organizationId: string;
  students: {
    total: number;
    active: number;
    inactive: number;
    avgAttendance: number;
    outstandingFees: number;
  };
  staff: {
    total: number;
  };
  timetables: {
    total: number;
    draft: number;
    published: number;
  };
  attendance: {
    totalRecords: number;
    avgAttendance: number;
  };
  finance: {
    totalTransactions: number;
    totalRevenue: number;
    totalExpenses: number;
    netRevenue: number;
  };
  recentActivity: {
    recentStudents: unknown[];
    recentAttendance: unknown[];
  };
}

export interface AnalyticsSnapshot {
  id: string;
  organizationId: string;
  granularity: string;
  snapshotDate: string;
  metrics: unknown;
}

export interface AnalyticsAlert {
  id: string;
  organizationId: string;
  title: string;
  message: string | null;
  severity: string;
  category: string;
  entityType: string | null;
  entityId: string | null;
  acknowledged: boolean;
  acknowledgedAt: string | null;
}

/**
 * Compute and return dashboard overview statistics for an organization.
 * Mirrors the web /api/dashboard/stats route but exposed as a shared service
 * so web and mobile clients can reuse the same logic.
 */
export async function getAnalyticsStats(
  organizationId: string,
): Promise<AnalyticsStats> {
  const sql = getSql();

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
    sql`
      SELECT
        COUNT(*) FILTER (WHERE status = 'active') AS total_students,
        COUNT(*) FILTER (WHERE status = 'inactive') AS inactive_students,
        COALESCE(SUM(fee_balance), 0) AS outstanding_fees,
        AVG(attendance_percent) AS avg_attendance
      FROM students
      WHERE organization_id = ${organizationId}::uuid
    `,
    // Staff stats
    sql`
      SELECT COUNT(*) FILTER (WHERE status = 'active') AS total_staff
      FROM staff
      WHERE organization_id = ${organizationId}::uuid
    `,
    // Timetable stats
    sql`
      SELECT COUNT(*) AS total_timetables
      FROM fet_timetables
      WHERE organization_id = ${organizationId}::uuid
    `,
    // Attendance stats
    sql`
      SELECT
        COUNT(*) AS total_records,
        AVG(attendance_percentage) AS avg_attendance
      FROM attendance_records
      WHERE organization_id = ${organizationId}::uuid
    `,
    // Finance stats
    sql`
      SELECT
        COUNT(*) AS total_transactions,
        COALESCE(SUM(amount), 0) AS total_revenue
      FROM payment_transactions
      WHERE organization_id = ${organizationId}::uuid
    `,
    // Recent students
    sql`
      SELECT id, admission_number AS admission_number,
             first_name AS first_name, last_name AS last_name,
             grade, status
      FROM students
      WHERE organization_id = ${organizationId}::uuid
      ORDER BY created_at DESC
      LIMIT 5
    `,
    // Recent attendance
    sql`
      SELECT id, student_id AS student_id,
             date, attendance_percentage AS attendance
      FROM attendance_records
      WHERE organization_id = ${organizationId}::uuid
      ORDER BY date DESC
      LIMIT 5
    `,
  ]);

  const students = (studentStats as any[])[0] ?? {};
  const staff = (staffStats as any[])[0] ?? {};
  const timetables = (timetableStats as any[])[0] ?? {};
  const attendance = (attendanceStats as any[])[0] ?? {};
  const finance = (financeStats as any[])[0] ?? {};

  const total = toNumber(students.total_students);
  const inactive = toNumber(students.inactive_students);

  return {
    organizationId,
    students: {
      total,
      active: total - inactive,
      inactive,
      avgAttendance: Math.round(toNumber(students.avg_attendance) || 0),
      outstandingFees: toNumber(students.outstanding_fees),
    },
    staff: {
      total: toNumber(staff.total_staff),
    },
    timetables: {
      total: toNumber(timetables.total_timetables),
      draft: 0,
      published: 0,
    },
    attendance: {
      totalRecords: toNumber(attendance.total_records),
      avgAttendance: Math.round(toNumber(attendance.avg_attendance) || 0),
    },
    finance: {
      totalTransactions: toNumber(finance.total_transactions),
      totalRevenue: toNumber(finance.total_revenue),
      totalExpenses: 0,
      netRevenue: toNumber(finance.total_revenue),
    },
    recentActivity: {
      recentStudents: (recentStudents as unknown[]) ?? [],
      recentAttendance: (recentAttendance as unknown[]) ?? [],
    },
  };
}

/**
 * Persist an analytics snapshot for an organization at a given granularity
 * and date. Upsert keyed by (organization_id, granularity, snapshot_date).
 */
export async function upsertAnalyticsSnapshot(
  organizationId: string,
  granularity: "daily" | "weekly" | "monthly" | "termly",
  snapshotDate: string,
  metrics: Record<string, unknown>,
): Promise<AnalyticsSnapshot> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO analytics_snapshots (
      organization_id, granularity, snapshot_date, metrics
    ) VALUES (
      ${organizationId}::uuid,
      ${granularity}::analytics_granularity,
      ${snapshotDate}::date,
      ${JSON.stringify(metrics)}::jsonb
    )
    ON CONFLICT (organization_id, granularity, snapshot_date)
    DO UPDATE SET
      metrics = EXCLUDED.metrics,
      updated_at = now()
    RETURNING id, organization_id, granularity, snapshot_date, metrics
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    granularity: r.granularity,
    snapshotDate: String(r.snapshot_date),
    metrics: r.metrics,
  };
}

/**
 * List analytics snapshots for an organization, newest first.
 */
export async function listAnalyticsSnapshots(
  organizationId: string,
  granularity?: "daily" | "weekly" | "monthly" | "termly",
): Promise<AnalyticsSnapshot[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, granularity, snapshot_date, metrics
    FROM analytics_snapshots
    WHERE organization_id = ${organizationId}::uuid
      ${granularity ? sql`AND granularity = ${granularity}::analytics_granularity` : sql``}
    ORDER BY snapshot_date DESC
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    granularity: r.granularity,
    snapshotDate: String(r.snapshot_date),
    metrics: r.metrics,
  }));
}

/**
 * List analytics alerts for an organization, newest first.
 */
export async function listAnalyticsAlerts(
  organizationId: string,
): Promise<AnalyticsAlert[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, title, message, severity, category,
           entity_type, entity_id, acknowledged, acknowledged_at
    FROM analytics_alerts
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY created_at DESC
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    title: r.title,
    message: r.message ?? null,
    severity: r.severity,
    category: r.category,
    entityType: r.entity_type ?? null,
    entityId: r.entity_id ?? null,
    acknowledged: r.acknowledged,
    acknowledgedAt: r.acknowledged_at ? String(r.acknowledged_at) : null,
  }));
}

/**
 * Create an analytics alert.
 */
export interface AnalyticsAlertInput {
  title: string;
  message?: string | null;
  severity?: "info" | "warning" | "critical";
  category: string;
  entityType?: string | null;
  entityId?: string | null;
}

export async function createAnalyticsAlert(
  organizationId: string,
  input: AnalyticsAlertInput,
): Promise<AnalyticsAlert> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO analytics_alerts (
      organization_id, title, message, severity, category,
      entity_type, entity_id
    ) VALUES (
      ${organizationId}::uuid,
      ${input.title},
      ${input.message ?? null},
      ${input.severity ?? "info"}::alert_severity,
      ${input.category},
      ${input.entityType ?? null},
      ${input.entityId ?? null}::uuid
    )
    RETURNING id, organization_id, title, message, severity, category,
              entity_type, entity_id, acknowledged, acknowledged_at
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    title: r.title,
    message: r.message ?? null,
    severity: r.severity,
    category: r.category,
    entityType: r.entity_type ?? null,
    entityId: r.entity_id ?? null,
    acknowledged: r.acknowledged,
    acknowledgedAt: r.acknowledged_at ? String(r.acknowledged_at) : null,
  };
}

/**
 * Acknowledge (resolve) an analytics alert.
 */
export async function acknowledgeAnalyticsAlert(
  id: string,
  organizationId: string,
): Promise<AnalyticsAlert | null> {
  const sql = getSql();
  const rows = (await sql`
    UPDATE analytics_alerts
    SET acknowledged = true,
        acknowledged_at = now(),
        updated_at = now()
    WHERE id = ${id}::uuid
      AND organization_id = ${organizationId}::uuid
    RETURNING id, organization_id, title, message, severity, category,
              entity_type, entity_id, acknowledged, acknowledged_at
  `) as any[];
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    title: r.title,
    message: r.message ?? null,
    severity: r.severity,
    category: r.category,
    entityType: r.entity_type ?? null,
    entityId: r.entity_id ?? null,
    acknowledged: r.acknowledged,
    acknowledgedAt: r.acknowledged_at ? String(r.acknowledged_at) : null,
  };
}
