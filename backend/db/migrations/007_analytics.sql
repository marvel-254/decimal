-- Decimal migration 007: Advanced analytics & dashboards
-- Analytics snapshots and rollup tables for dashboard/reporting. Idempotent.

-- Enum for analytics snapshot granularity
CREATE TYPE analytics_granularity AS ENUM ('daily', 'weekly', 'monthly', 'termly');

-- Snapshot table for pre-computed analytics rollups.
-- Stores JSON-serialized rollup data keyed by organization, granularity, and
-- snapshot date so dashboards can render without recomputing on every request.
CREATE TABLE IF NOT EXISTS analytics_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  granularity analytics_granularity NOT NULL,
  snapshot_date date NOT NULL,
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT analytics_snapshots_org_granularity_date_unique
    UNIQUE (organization_id, granularity, snapshot_date)
);
CREATE INDEX IF NOT EXISTS analytics_snapshots_org_idx ON analytics_snapshots (organization_id);
CREATE INDEX IF NOT EXISTS analytics_snapshots_org_granularity_idx
  ON analytics_snapshots (organization_id, granularity);
CREATE INDEX IF NOT EXISTS analytics_snapshots_date_idx
  ON analytics_snapshots (organization_id, snapshot_date DESC);

-- Real-time alerts generated from analytics rules (e.g. low attendance,
-- outstanding fees, overdue maintenance).
CREATE TYPE alert_severity AS ENUM ('info', 'warning', 'critical');

CREATE TABLE IF NOT EXISTS analytics_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  title text NOT NULL,
  message text,
  severity alert_severity NOT NULL DEFAULT 'info',
  category text NOT NULL, -- 'attendance' | 'finance' | 'operations' | 'academics'
  entity_type text,
  entity_id uuid,
  acknowledged boolean NOT NULL DEFAULT false,
  acknowledged_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS analytics_alerts_org_idx ON analytics_alerts (organization_id);
CREATE INDEX IF NOT EXISTS analytics_alerts_org_severity_idx
  ON analytics_alerts (organization_id, severity);
CREATE INDEX IF NOT EXISTS analytics_alerts_org_ack_idx
  ON analytics_alerts (organization_id, acknowledged);
