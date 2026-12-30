/**
 * Web-facing advanced analytics & dashboards backed by the shared Neon Postgres
 * module (@decimal/backend/db/analytics).
 */
export {
  getAnalyticsStats,
  type AnalyticsStats,
  upsertAnalyticsSnapshot,
  listAnalyticsSnapshots,
  type AnalyticsSnapshot,
  listAnalyticsAlerts,
  createAnalyticsAlert,
  acknowledgeAnalyticsAlert,
  type AnalyticsAlert,
  type AnalyticsAlertInput,
} from "@decimal/backend/db/analytics";
export { getSql } from "@decimal/backend/db/client";
