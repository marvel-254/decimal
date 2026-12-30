/**
 * Campus security service layer.
 *
 * Wraps the shared Neon Postgres security module
 * (@decimal/backend/db/security, re-exported via @/lib/security) for use by
 * Next.js route handlers.
 *
 * Covers: visitor management, security incidents, biometric gate access logs,
 * and a campus security dashboard rollup.
 */
import {
  listVisitors,
  createVisitor,
  updateVisitorStatus,
  listSecurityIncidents,
  createSecurityIncident,
  resolveSecurityIncident,
  getSecurityDashboard,
  logBiometricAccess,
  listBiometricAccessLogs,
  type Visitor,
  type VisitorInput,
  type VisitorStatus,
  type SecurityIncident,
  type SecurityIncidentInput,
  type SecuritySeverity,
  type SecurityStatus,
  type BiometricAccessLog,
  type BiometricAccessLogInput,
} from "@/lib/security";

export type {
  Visitor,
  VisitorInput,
  VisitorStatus,
  SecurityIncident,
  SecurityIncidentInput,
  SecuritySeverity,
  SecurityStatus,
  BiometricAccessLog,
  BiometricAccessLogInput,
};

/* ---------- Visitors ---------- */

export async function getVisitors(orgId: string, status?: VisitorStatus) {
  return listVisitors(orgId, status);
}

export async function addVisitor(orgId: string, input: VisitorInput): Promise<Visitor> {
  return createVisitor(orgId, input);
}

export async function setVisitorStatus(
  id: string,
  orgId: string,
  status: VisitorStatus,
  opts?: { checkIn?: boolean; checkOut?: boolean; approvedBy?: string | null },
): Promise<Visitor | null> {
  return updateVisitorStatus(id, orgId, status, opts?.checkIn, opts?.checkOut, opts?.approvedBy ?? null);
}

/* ---------- Security incidents ---------- */

export async function getSecurityIncidents(orgId: string, status?: SecurityStatus) {
  return listSecurityIncidents(orgId, status);
}

export async function addSecurityIncident(orgId: string, input: SecurityIncidentInput): Promise<SecurityIncident> {
  return createSecurityIncident(orgId, input);
}

export async function closeSecurityIncident(id: string, orgId: string): Promise<SecurityIncident | null> {
  return resolveSecurityIncident(id, orgId);
}

/* ---------- Biometric access logs ---------- */

export async function recordBiometricAccess(orgId: string, input: BiometricAccessLogInput): Promise<BiometricAccessLog> {
  return logBiometricAccess(orgId, input);
}

export async function getBiometricAccessLogs(orgId: string, personType?: string) {
  return listBiometricAccessLogs(orgId, personType);
}

/* ---------- Dashboard ---------- */

export async function getCampusSecurityDashboard(orgId: string) {
  return getSecurityDashboard(orgId);
}
