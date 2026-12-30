/**
 * Web-facing campus security service backed by the shared Neon Postgres module.
 *
 * Route handlers stay thin while web and mobile can share the same backend
 * logic in @decimal/backend/db/security.ts.
 */
export {
  listVisitors,
  createVisitor,
  updateVisitorStatus,
  type Visitor,
  type VisitorInput,
  type VisitorStatus,
  listSecurityIncidents,
  createSecurityIncident,
  resolveSecurityIncident,
  getSecurityDashboard,
  type SecurityIncident,
  type SecurityIncidentInput,
  type SecuritySeverity,
  type SecurityStatus,
  logBiometricAccess,
  listBiometricAccessLogs,
  type BiometricAccessLog,
  type BiometricAccessLogInput,
  type BiometricEventType,
} from "@decimal/backend/db/security";
export { getSql } from "@decimal/backend/db/client";
