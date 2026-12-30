/**
 * Offline-first sync API routes
 *   GET  : List sync records, conflicts, and pending queue for an org
 *   POST : Upsert a sync record or enqueue a sync operation
 *   PATCH: Mark an entity as synced, resolve a conflict, or mark queue item processed
 */
import { NextRequest, NextResponse } from "next/server";
import {
  getSyncRecords,
  upsertSyncRecord,
  markSynced,
  recordConflict,
  resolveConflict,
  listConflicts,
  enqueueSyncOperation,
  listSyncQueue,
  markQueueProcessed,
} from "@/services/syncService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const [records, queue] = await Promise.all([
      getSyncRecords(organizationId),
      listSyncQueue(organizationId),
    ]);
    return NextResponse.json({ records, queue });
  } catch (error) {
    console.error("GET /api/sync failed:", error);
    return NextResponse.json(
      { error: "Failed to list sync state" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { action } = body ?? {};

    if (action === "upsert_record") {
      const { entityType, entityId, status } = body ?? {};
      if (!entityType || !entityId) {
        return NextResponse.json(
          { error: "entityType and entityId are required" },
          { status: 400 },
        );
      }
      const record = await upsertSyncRecord(
        organizationId,
        entityType,
        entityId,
        status,
      );
      return NextResponse.json({ record }, { status: 201 });
    }

    if (action === "enqueue") {
      const { operation, entityType, entityId, payload } = body ?? {};
      if (!operation || !entityType || !entityId) {
        return NextResponse.json(
          { error: "operation, entityType, and entityId are required" },
          { status: 400 },
        );
      }
      const queued = await enqueueSyncOperation(
        organizationId,
        operation,
        entityType,
        entityId,
        payload,
      );
      return NextResponse.json({ queued }, { status: 201 });
    }

    if (action === "record_conflict") {
      const { entityType, entityId, localVersion, serverVersion, localPayload, serverPayload } = body ?? {};
      if (!entityType || !entityId) {
        return NextResponse.json(
          { error: "entityType and entityId are required" },
          { status: 400 },
        );
      }
      const conflict = await recordConflict(
        organizationId,
        entityType,
        entityId,
        localVersion ?? 1,
        serverVersion ?? 1,
        localPayload ?? {},
        serverPayload ?? {},
      );
      return NextResponse.json({ conflict }, { status: 201 });
    }

    return NextResponse.json(
      { error: "Unknown action: upsert_record | enqueue | record_conflict" },
      { status: 400 },
    );
  } catch (error) {
    console.error("POST /api/sync failed:", error);
    return NextResponse.json({ error: "Failed to process sync action" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { action } = body ?? {};

    if (action === "mark_synced") {
      const { entityType, entityId } = body ?? {};
      if (!entityType || !entityId) {
        return NextResponse.json(
          { error: "entityType and entityId are required" },
          { status: 400 },
        );
      }
      await markSynced(organizationId, entityType, entityId);
      return NextResponse.json({ ok: true });
    }

    if (action === "resolve_conflict") {
      const { id, resolution } = body ?? {};
      if (!id) {
        return NextResponse.json({ error: "id is required" }, { status: 400 });
      }
      await resolveConflict(id, resolution ?? {});
      return NextResponse.json({ ok: true });
    }

    if (action === "mark_queue_processed") {
      const { id, error } = body ?? {};
      if (!id) {
        return NextResponse.json({ error: "id is required" }, { status: 400 });
      }
      await markQueueProcessed(id, error ?? null);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      { error: "Unknown action: mark_synced | resolve_conflict | mark_queue_processed" },
      { status: 400 },
    );
  } catch (error) {
    console.error("PATCH /api/sync failed:", error);
    return NextResponse.json({ error: "Failed to update sync state" }, { status: 500 });
  }
}
