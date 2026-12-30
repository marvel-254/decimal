/**
 * Advanced analytics service layer.
 *
 * Wraps the shared Neon Postgres analytics module
 * (@decimal/backend/db/analytics, re-exported via @/lib/analytics)
 * for use by Next.js route handlers.
 */
import {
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
} from "@/lib/analytics";

export type { AnalyticsStats, AnalyticsSnapshot, AnalyticsAlert, AnalyticsAlertInput };

/* ---------- Stats ---------- */

export async function getStats(
  organizationId: string,
): Promise<AnalyticsStats> {
  return getAnalyticsStats(organizationId);
}

/* ---------- Snapshots ---------- */

export async function getSnapshots(
  organizationId: string,
  granularity?: "daily" | "weekly" | "monthly" | "termly",
): Promise<AnalyticsSnapshot[]> {
  return listAnalyticsSnapshots(organizationId, granularity);
}

export async function saveSnapshot(
  organizationId: string,
  granularity: "daily" | "weekly" | "monthly" | "termly",
  snapshotDate: string,
  metrics: Record<string, unknown>,
): Promise<AnalyticsSnapshot> {
  return upsertAnalyticsSnapshot(organizationId, granularity, snapshotDate, metrics);
}

/* ---------- Alerts ---------- */

export async function getAlerts(
  organizationId: string,
): Promise<AnalyticsAlert[]> {
  return listAnalyticsAlerts(organizationId);
}

export async function addAlert(
  organizationId: string,
  input: AnalyticsAlertInput,
): Promise<AnalyticsAlert> {
  return createAnalyticsAlert(organizationId, input);
}

export async function acknowledgeAlert(
  id: string,
  organizationId: string,
): Promise<AnalyticsAlert | null> {
  return acknowledgeAnalyticsAlert(id, organizationId);
}
