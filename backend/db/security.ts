/**
 * Attendance & Campus Security (Module 5) shared backend service.
 *
 * Tables: visitors, security_incidents, biometric_access_logs (migration 009).
 * Attendance core tables live in `attendance_records` (migration 004).
 *
 * All queries are tenant-scoped by organization_id.
 */
import { getSql } from "./client";

export type VisitorStatus =
  | "PENDING"
  | "APPROVED"
  | "CHECKED_IN"
  | "CHECKED_OUT"
  | "REJECTED";

export type SecuritySeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type SecurityStatus = "OPEN" | "INVESTIGATING" | "RESOLVED" | "CLOSED";
export type BiometricEventType = "ENTRY" | "EXIT" | "DENIED";

export interface Visitor {
  id: string;
  organizationId: string;
  name: string;
  phone: string | null;
  email: string | null;
  idNumber: string | null;
  purpose: string | null;
  hostId: string | null;
  hostName: string | null;
  status: VisitorStatus;
  checkInAt: string | null;
  checkOutAt: string | null;
  approvedBy: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VisitorInput {
  name: string;
  phone?: string | null;
  email?: string | null;
  idNumber?: string | null;
  purpose?: string | null;
  hostId?: string | null;
  hostName?: string | null;
  notes?: string | null;
}

export interface SecurityIncident {
  id: string;
  organizationId: string;
  title: string;
  description: string | null;
  location: string | null;
  severity: SecuritySeverity;
  status: SecurityStatus;
  reportedBy: string | null;
  assignedTo: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SecurityIncidentInput {
  title: string;
  description?: string | null;
  location?: string | null;
  severity?: SecuritySeverity;
  status?: SecurityStatus;
  reportedBy?: string | null;
  assignedTo?: string | null;
}

export interface BiometricAccessLog {
  id: string;
  organizationId: string;
  personType: string;
  personId: string;
  personName: string | null;
  eventType: BiometricEventType;
  gateName: string | null;
  verified: boolean;
  createdAt: string;
}

export interface BiometricAccessLogInput {
  personType: string;
  personId: string;
  personName?: string | null;
  eventType?: BiometricEventType;
  gateName?: string | null;
  verified?: boolean;
}

/* ---------- Visitors ---------- */

export async function listVisitors(
  organizationId: string,
  status?: VisitorStatus,
): Promise<Visitor[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id AS "organizationId", name, phone, email,
           id_number AS "idNumber", purpose, host_id AS "hostId",
           host_name AS "hostName", status, check_in_at AS "checkInAt",
           check_out_at AS "checkOutAt", approved_by AS "approvedBy", notes,
           created_at AS "createdAt", updated_at AS "updatedAt"
    FROM visitors
    WHERE organization_id = ${organizationId}::uuid
      ${status ? sql`AND status = ${status}` : sql``}
    ORDER BY created_at DESC
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organizationId,
    name: r.name,
    phone: r.phone ?? null,
    email: r.email ?? null,
    idNumber: r.idNumber ?? null,
    purpose: r.purpose ?? null,
    hostId: r.hostId ?? null,
    hostName: r.hostName ?? null,
    status: r.status,
    checkInAt: r.checkInAt ?? null,
    checkOutAt: r.checkOutAt ?? null,
    approvedBy: r.approvedBy ?? null,
    notes: r.notes ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function createVisitor(
  organizationId: string,
  input: VisitorInput,
): Promise<Visitor> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO visitors
      (organization_id, name, phone, email, id_number, purpose, host_id,
       host_name, status, notes)
    VALUES
      (${organizationId}::uuid, ${input.name}, ${input.phone ?? null},
       ${input.email ?? null}, ${input.idNumber ?? null}, ${input.purpose ?? null},
       ${input.hostId ?? null}, ${input.hostName ?? null}, 'PENDING',
       ${input.notes ?? null})
    RETURNING id, organization_id AS "organizationId", name, phone, email,
              id_number AS "idNumber", purpose, host_id AS "hostId",
              host_name AS "hostName", status, check_in_at AS "checkInAt",
              check_out_at AS "checkOutAt", approved_by AS "approvedBy", notes,
              created_at AS "createdAt", updated_at AS "updatedAt"
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    name: r.name,
    phone: r.phone ?? null,
    email: r.email ?? null,
    idNumber: r.idNumber ?? null,
    purpose: r.purpose ?? null,
    hostId: r.hostId ?? null,
    hostName: r.hostName ?? null,
    status: r.status,
    checkInAt: r.checkInAt ?? null,
    checkOutAt: r.checkOutAt ?? null,
    approvedBy: r.approvedBy ?? null,
    notes: r.notes ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

export async function updateVisitorStatus(
  id: string,
  organizationId: string,
  status: VisitorStatus,
  checkIn?: boolean,
  checkOut?: boolean,
  approvedBy?: string | null,
): Promise<Visitor | null> {
  const sql = getSql();
  const clauses: any[] = [sql`status = ${status}`];
  const values: any[] = [status];

  if (checkIn) {
    clauses.push(sql`check_in_at = now()`);
  }
  if (checkOut) {
    clauses.push(sql`check_out_at = now()`);
  }
  if (approvedBy) {
    clauses.push(sql`approved_by = ${approvedBy}::uuid`);
    values.push(approvedBy);
  }
  clauses.push(sql`updated_at = now()`);

  const setSql = clauses.join(", ");
  const rows = (await sql`
    UPDATE visitors
    SET ${sql.unsafe(setSql)}
    WHERE id = ${id}::uuid AND organization_id = ${organizationId}::uuid
    RETURNING id, organization_id AS "organizationId", name, phone, email,
              id_number AS "idNumber", purpose, host_id AS "hostId",
              host_name AS "hostName", status, check_in_at AS "checkInAt",
              check_out_at AS "checkOutAt", approved_by AS "approvedBy", notes,
              created_at AS "createdAt", updated_at AS "updatedAt"
  `) as any[];
  if (!rows.length) return null;
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    name: r.name,
    phone: r.phone ?? null,
    email: r.email ?? null,
    idNumber: r.idNumber ?? null,
    purpose: r.purpose ?? null,
    hostId: r.hostId ?? null,
    hostName: r.hostName ?? null,
    status: r.status,
    checkInAt: r.checkInAt ?? null,
    checkOutAt: r.checkOutAt ?? null,
    approvedBy: r.approvedBy ?? null,
    notes: r.notes ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

/* ---------- Security incidents ---------- */

export async function listSecurityIncidents(
  organizationId: string,
  status?: SecurityStatus,
): Promise<SecurityIncident[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id AS "organizationId", title, description,
           location, severity, status, reported_by AS "reportedBy",
           assigned_to AS "assignedTo", resolved_at AS "resolvedAt",
           created_at AS "createdAt", updated_at AS "updatedAt"
    FROM security_incidents
    WHERE organization_id = ${organizationId}::uuid
      ${status ? sql`AND status = ${status}` : sql``}
    ORDER BY created_at DESC
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organizationId,
    title: r.title,
    description: r.description ?? null,
    location: r.location ?? null,
    severity: r.severity,
    status: r.status,
    reportedBy: r.reportedBy ?? null,
    assignedTo: r.assignedTo ?? null,
    resolvedAt: r.resolvedAt ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function createSecurityIncident(
  organizationId: string,
  input: SecurityIncidentInput,
): Promise<SecurityIncident> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO security_incidents
      (organization_id, title, description, location, severity, status,
       reported_by, assigned_to)
    VALUES
      (${organizationId}::uuid, ${input.title}, ${input.description ?? null},
       ${input.location ?? null}, ${input.severity ?? "MEDIUM"},
       ${input.status ?? "OPEN"}, ${input.reportedBy ?? null},
       ${input.assignedTo ?? null})
    RETURNING id, organization_id AS "organizationId", title, description,
              location, severity, status, reported_by AS "reportedBy",
              assigned_to AS "assignedTo", resolved_at AS "resolvedAt",
              created_at AS "createdAt", updated_at AS "updatedAt"
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    title: r.title,
    description: r.description ?? null,
    location: r.location ?? null,
    severity: r.severity,
    status: r.status,
    reportedBy: r.reportedBy ?? null,
    assignedTo: r.assignedTo ?? null,
    resolvedAt: r.resolvedAt ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

export async function resolveSecurityIncident(
  id: string,
  organizationId: string,
): Promise<SecurityIncident | null> {
  const sql = getSql();
  const rows = (await sql`
    UPDATE security_incidents
    SET status = 'RESOLVED', resolved_at = now(), updated_at = now()
    WHERE id = ${id}::uuid AND organization_id = ${organizationId}::uuid
    RETURNING id, organization_id AS "organizationId", title, description,
              location, severity, status, reported_by AS "reportedBy",
              assigned_to AS "assignedTo", resolved_at AS "resolvedAt",
              created_at AS "createdAt", updated_at AS "updatedAt"
  `) as any[];
  if (!rows.length) return null;
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    title: r.title,
    description: r.description ?? null,
    location: r.location ?? null,
    severity: r.severity,
    status: r.status,
    reportedBy: r.reportedBy ?? null,
    assignedTo: r.assignedTo ?? null,
    resolvedAt: r.resolvedAt ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

export async function getSecurityDashboard(
  organizationId: string,
): Promise<{
  openIncidents: number;
  criticalIncidents: number;
  pendingVisitors: number;
  checkedInVisitors: number;
  biometricEntriesToday: number;
  biometricDeniedToday: number;
}> {
  const sql = getSql();
  const [incidentRow, visitorRow, biometricRow] = (await Promise.all([
    sql`
      SELECT
        COUNT(*) FILTER (WHERE status <> 'CLOSED')::int AS open_incidents,
        COUNT(*) FILTER (WHERE severity = 'CRITICAL' AND status <> 'CLOSED')::int AS critical_incidents
      FROM security_incidents
      WHERE organization_id = ${organizationId}::uuid
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE status = 'PENDING')::int AS pending_visitors,
        COUNT(*) FILTER (WHERE status = 'CHECKED_IN')::int AS checked_in_visitors
      FROM visitors
      WHERE organization_id = ${organizationId}::uuid
    `,
    sql`
      SELECT
        COUNT(*) FILTER (WHERE event_type = 'ENTRY' AND created_at >= now() - interval '1 day')::int AS biometric_entries_today,
        COUNT(*) FILTER (WHERE event_type = 'DENIED' AND created_at >= now() - interval '1 day')::int AS biometric_denied_today
      FROM biometric_access_logs
      WHERE organization_id = ${organizationId}::uuid
    `,
  ])) as any[];
  const i = incidentRow[0] ?? { open_incidents: 0, critical_incidents: 0 };
  const v = visitorRow[0] ?? { pending_visitors: 0, checked_in_visitors: 0 };
  const b = biometricRow[0] ?? { biometric_entries_today: 0, biometric_denied_today: 0 };
  return {
    openIncidents: i.open_incidents,
    criticalIncidents: i.critical_incidents,
    pendingVisitors: v.pending_visitors,
    checkedInVisitors: v.checked_in_visitors,
    biometricEntriesToday: b.biometric_entries_today,
    biometricDeniedToday: b.biometric_denied_today,
  };
}

/* ---------- Biometric access logs ---------- */

export async function logBiometricAccess(
  organizationId: string,
  input: BiometricAccessLogInput,
): Promise<BiometricAccessLog> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO biometric_access_logs
      (organization_id, person_type, person_id, person_name, event_type,
       gate_name, verified)
    VALUES
      (${organizationId}::uuid, ${input.personType}, ${input.personId},
       ${input.personName ?? null}, ${input.eventType ?? "ENTRY"},
       ${input.gateName ?? null}, ${input.verified ?? true})
    RETURNING id, organization_id AS "organizationId", person_type AS "personType",
              person_id AS "personId", person_name AS "personName",
              event_type AS "eventType", gate_name AS "gateName", verified,
              created_at AS "createdAt"
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    personType: r.personType,
    personId: r.personId,
    personName: r.personName ?? null,
    eventType: r.eventType,
    gateName: r.gateName ?? null,
    verified: r.verified,
    createdAt: r.createdAt,
  };
}

export async function listBiometricAccessLogs(
  organizationId: string,
  personType?: string,
): Promise<BiometricAccessLog[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id AS "organizationId", person_type AS "personType",
           person_id AS "personId", person_name AS "personName",
           event_type AS "eventType", gate_name AS "gateName", verified,
           created_at AS "createdAt"
    FROM biometric_access_logs
    WHERE organization_id = ${organizationId}::uuid
      ${personType ? sql`AND person_type = ${personType}` : sql``}
    ORDER BY created_at DESC
    LIMIT 200
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organizationId,
    personType: r.personType,
    personId: r.personId,
    personName: r.personName ?? null,
    eventType: r.eventType,
    gateName: r.gateName ?? null,
    verified: r.verified,
    createdAt: r.createdAt,
  }));
}
