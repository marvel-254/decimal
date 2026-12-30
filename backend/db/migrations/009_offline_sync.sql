-- Decimal migration 009: Offline-first sync
-- Sync status tracking, conflict resolution, and sync queue tables.
-- Idempotent.

CREATE TYPE sync_entity_type AS ENUM (
  'student', 'attendance', 'assessment', 'fee', 'invoice',
  'payment', 'announcement', 'timetable', 'communication'
);

CREATE TYPE sync_operation AS ENUM ('create', 'update', 'delete');

CREATE TYPE sync_status AS ENUM ('pending', 'synced', 'conflict', 'failed');

-- Tracks the last known sync state per entity per organization.
CREATE TABLE IF NOT EXISTS sync_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  entity_type sync_entity_type NOT NULL,
  entity_id text NOT NULL,
  last_synced_at timestamptz,
  version integer NOT NULL DEFAULT 1,
  status sync_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, entity_type, entity_id)
);
CREATE INDEX IF NOT EXISTS sync_records_org_idx ON sync_records (organization_id);
CREATE INDEX IF NOT EXISTS sync_records_org_status_idx ON sync_records (organization_id, status);

-- Records conflicts detected between local and server versions of an entity.
CREATE TABLE IF NOT EXISTS sync_conflicts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  entity_type sync_entity_type NOT NULL,
  entity_id text NOT NULL,
  local_version integer NOT NULL,
  server_version integer NOT NULL,
  local_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  server_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  resolved boolean NOT NULL DEFAULT false,
  resolution jsonb,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, entity_type, entity_id)
);
CREATE INDEX IF NOT EXISTS sync_conflicts_org_idx ON sync_conflicts (organization_id);
CREATE INDEX IF NOT EXISTS sync_conflicts_org_unresolved_idx ON sync_conflicts (organization_id, resolved);

-- Queue of pending sync operations awaiting upload to the server.
CREATE TABLE IF NOT EXISTS sync_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  operation sync_operation NOT NULL,
  entity_type sync_entity_type NOT NULL,
  entity_id text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  retry_count integer NOT NULL DEFAULT 0,
  max_retries integer NOT NULL DEFAULT 3,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sync_queue_org_idx ON sync_queue (organization_id);
CREATE INDEX IF NOT EXISTS sync_queue_org_created_idx ON sync_queue (organization_id, created_at);
