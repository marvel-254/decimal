/**
 * Offline-first sync service backed by Neon Postgres.
 *
 * Tables (migration 009_offline_sync.sql): sync_records,
 * sync_conflicts, sync_queue.
 *
 * Provides the server-side primitives for an offline-first client:
 *   - sync_records: track last-synced state + version per entity/org
 *   - sync_conflicts: record local/server payload divergence awaiting resolution
 *   - sync_queue: pending operations awaiting upload/download
 *
 * Client pulls changes since a cursor (last_synced_at), pushes local
 * operations via the queue, and resolves conflicts manually or automatically.
 */
import { getSql } from "./client";

export interface SyncRecord {
  id: string;
  organizationId: string;
  entityType: string;
  entityId: string;
  lastSyncedAt: string | null;
  version: number;
  status: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface SyncConflict {
  id: string;
  organizationId: string;
  entityType: string;
  entityId: string;
  localVersion: number;
  serverVersion: number;
  localPayload: unknown;
  serverPayload: unknown;
  resolved: boolean;
  resolution: unknown;
  resolvedAt: string | null;
  createdAt: string | null;
}

export interface SyncQueueItem {
  id: string;
  organizationId: string;
  operation: string;
  entityType: string;
  entityId: string;
  payload: unknown;
  retryCount: number;
  maxRetries: number;
  lastError: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export async function getSyncRecords(
  organizationId: string,
): Promise<SyncRecord[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, entity_type, entity_id, last_synced_at,
           version, status, created_at, updated_at
    FROM sync_records
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY entity_type, entity_id
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    entityType: r.entity_type,
    entityId: r.entity_id,
    lastSyncedAt: r.last_synced_at ? String(r.last_synced_at) : null,
    version: r.version,
    status: r.status,
    createdAt: r.created_at ? String(r.created_at) : null,
    updatedAt: r.updated_at ? String(r.updated_at) : null,
  }));
}

export async function upsertSyncRecord(
  organizationId: string,
  entityType: string,
  entityId: string,
  status?: string,
): Promise<SyncRecord> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO sync_records (
      organization_id, entity_type, entity_id, status, version
    ) VALUES (
      ${organizationId}::uuid,
      ${entityType}::sync_entity_type,
      ${entityId}::text,
      ${status ?? "pending"}::sync_status,
      1
    )
    ON CONFLICT (organization_id, entity_type, entity_id) DO UPDATE
      SET version = sync_records.version + 1,
          status = COALESCE(${status ?? null}::sync_status, sync_records.status),
          updated_at = now()
    RETURNING id, organization_id, entity_type, entity_id, last_synced_at,
              version, status, created_at, updated_at
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    entityType: r.entity_type,
    entityId: r.entity_id,
    lastSyncedAt: r.last_synced_at ? String(r.last_synced_at) : null,
    version: r.version,
    status: r.status,
    createdAt: r.created_at ? String(r.created_at) : null,
    updatedAt: r.updated_at ? String(r.updated_at) : null,
  };
}

export async function markSynced(
  organizationId: string,
  entityType: string,
  entityId: string,
): Promise<void> {
  const sql = getSql();
  await sql`
    UPDATE sync_records
    SET last_synced_at = now(),
        status = 'synced',
        updated_at = now()
    WHERE organization_id = ${organizationId}::uuid
      AND entity_type = ${entityType}::sync_entity_type
      AND entity_id = ${entityId}::text
  `;
}

export async function recordConflict(
  organizationId: string,
  entityType: string,
  entityId: string,
  localVersion: number,
  serverVersion: number,
  localPayload: unknown,
  serverPayload: unknown,
): Promise<SyncConflict> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO sync_conflicts (
      organization_id, entity_type, entity_id, local_version, server_version,
      local_payload, server_payload, resolved
    ) VALUES (
      ${organizationId}::uuid,
      ${entityType}::sync_entity_type,
      ${entityId}::text,
      ${localVersion}::int,
      ${serverVersion}::int,
      ${JSON.stringify(localPayload)}::jsonb,
      ${JSON.stringify(serverPayload)}::jsonb,
      false
    )
    ON CONFLICT (organization_id, entity_type, entity_id) DO UPDATE
      SET local_version = EXCLUDED.local_version,
          server_version = EXCLUDED.server_version,
          local_payload = EXCLUDED.local_payload,
          server_payload = EXCLUDED.server_payload,
          resolved = false,
          resolution = NULL,
          resolved_at = NULL,
          created_at = now()
    RETURNING id, organization_id, entity_type, entity_id, local_version,
              server_version, local_payload, server_payload, resolved,
              resolution, resolved_at, created_at
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    entityType: r.entity_type,
    entityId: r.entity_id,
    localVersion: r.local_version,
    serverVersion: r.server_version,
    localPayload: r.local_payload,
    serverPayload: r.server_payload,
    resolved: r.resolved,
    resolution: r.resolution,
    resolvedAt: r.resolved_at ? String(r.resolved_at) : null,
    createdAt: r.created_at ? String(r.created_at) : null,
  };
}

export async function resolveConflict(
  id: string,
  resolution: unknown,
): Promise<void> {
  const sql = getSql();
  await sql`
    UPDATE sync_conflicts
    SET resolved = true,
        resolution = ${JSON.stringify(resolution)}::jsonb,
        resolved_at = now()
    WHERE id = ${id}::uuid
  `;
}

export async function listConflicts(
  organizationId: string,
  resolved?: boolean,
): Promise<SyncConflict[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, entity_type, entity_id, local_version,
           server_version, local_payload, server_payload, resolved,
           resolution, resolved_at, created_at
    FROM sync_conflicts
    WHERE organization_id = ${organizationId}::uuid
      ${resolved !== undefined
        ? sql`AND resolved = ${resolved}::boolean`
        : sql``}
    ORDER BY created_at DESC
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    entityType: r.entity_type,
    entityId: r.entity_id,
    localVersion: r.local_version,
    serverVersion: r.server_version,
    localPayload: r.local_payload,
    serverPayload: r.server_payload,
    resolved: r.resolved,
    resolution: r.resolution,
    resolvedAt: r.resolved_at ? String(r.resolved_at) : null,
    createdAt: r.created_at ? String(r.created_at) : null,
  }));
}

export async function enqueueSyncOperation(
  organizationId: string,
  operation: string,
  entityType: string,
  entityId: string,
  payload: unknown,
): Promise<SyncQueueItem> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO sync_queue (
      organization_id, operation, entity_type, entity_id, payload
    ) VALUES (
      ${organizationId}::uuid,
      ${operation}::sync_operation,
      ${entityType}::sync_entity_type,
      ${entityId}::text,
      ${JSON.stringify(payload)}::jsonb
    )
    RETURNING id, organization_id, operation, entity_type, entity_id, payload,
              retry_count, max_retries, last_error, created_at, updated_at
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    operation: r.operation,
    entityType: r.entity_type,
    entityId: r.entity_id,
    payload: r.payload,
    retryCount: r.retry_count,
    maxRetries: r.max_retries,
    lastError: r.last_error ?? null,
    createdAt: r.created_at ? String(r.created_at) : null,
    updatedAt: r.updated_at ? String(r.updated_at) : null,
  };
}

export async function listSyncQueue(
  organizationId: string,
  limit: number = 100,
): Promise<SyncQueueItem[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, operation, entity_type, entity_id, payload,
           retry_count, max_retries, last_error, created_at, updated_at
    FROM sync_queue
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY created_at ASC
    LIMIT ${limit}::int
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    operation: r.operation,
    entityType: r.entity_type,
    entityId: r.entity_id,
    payload: r.payload,
    retryCount: r.retry_count,
    maxRetries: r.max_retries,
    lastError: r.last_error ?? null,
    createdAt: r.created_at ? String(r.created_at) : null,
    updatedAt: r.updated_at ? String(r.updated_at) : null,
  }));
}

export async function markQueueProcessed(
  id: string,
  error?: string | null,
): Promise<void> {
  const sql = getSql();
  await sql`
    DELETE FROM sync_queue
    WHERE id = ${id}::uuid
  `;
}
