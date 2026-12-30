/**
 * Offline-first sync service layer for the web app.
 *
 * Re-exports the shared backend sync service from `@decimal/backend/db/sync`
 * so API route handlers stay thin and delegate business logic there.
 */
export {
  getSyncRecords,
  upsertSyncRecord,
  markSynced,
  recordConflict,
  resolveConflict,
  listConflicts,
  enqueueSyncOperation,
  listSyncQueue,
  markQueueProcessed,
} from "@decimal/backend/db/sync";

export type { SyncRecord, SyncConflict, SyncQueueItem } from "@decimal/backend/db/sync";
