/**
 * Advanced analytics API routes
 * GET  ?kind=stats|snapshots|alerts&granularity=daily|weekly|monthly|termly
 * POST : create an alert
 * POST ?kind=snapshot : upsert a snapshot
 * PATCH ?kind=alert&id=<id> : acknowledge an alert
 */
import { NextRequest, NextResponse } from "next/server";
import {
  getStats,
  getSnapshots,
  saveSnapshot,
  getAlerts,
  addAlert,
  acknowledgeAlert,
} from "@/services/analyticsService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

type Kind = "stats" | "snapshots" | "alerts";

function kindOf(req: NextRequest): Kind | null {
  const k = req.nextUrl.searchParams.get("kind") as Kind | null;
  return ["stats", "snapshots", "alerts"].includes(k ?? "") ? (k as Kind) : null;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const kind = kindOf(req);

    switch (kind) {
      case "stats":
        return NextResponse.json({ stats: await getStats(organizationId) });
      case "snapshots": {
        const granularity = req.nextUrl.searchParams.get("granularity") as
          | "daily"
          | "weekly"
          | "monthly"
          | "termly"
          | undefined;
        return NextResponse.json({
          snapshots: await getSnapshots(organizationId, granularity),
        });
      }
      case "alerts":
        return NextResponse.json({ alerts: await getAlerts(organizationId) });
      default:
        return NextResponse.json(
          { error: "kind is required (stats|snapshots|alerts)" },
          { status: 400 },
        );
    }
  } catch (error) {
    console.error("GET /api/analytics failed:", error);
    return NextResponse.json({ error: "Failed to fetch analytics data" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const kind = kindOf(req);
    const body = await req.json();

    if (kind === "snapshots") {
      const { granularity, snapshotDate, metrics } = body as {
        granularity?: "daily" | "weekly" | "monthly" | "termly";
        snapshotDate?: string;
        metrics?: Record<string, unknown>;
      };
      if (!granularity || !snapshotDate || !metrics) {
        return NextResponse.json(
          { error: "granularity, snapshotDate, and metrics are required" },
          { status: 400 },
        );
      }
      const snapshot = await saveSnapshot(
        organizationId,
        granularity,
        snapshotDate,
        metrics,
      );
      return NextResponse.json({ snapshot }, { status: 201 });
    }

    // Default: create an alert
    const { title, message, severity, category, entityType, entityId } = body as {
      title?: string;
      message?: string | null;
      severity?: "info" | "warning" | "critical";
      category?: string;
      entityType?: string | null;
      entityId?: string | null;
    };
    if (!title || !category) {
      return NextResponse.json(
        { error: "title and category are required" },
        { status: 400 },
      );
    }
    const alert = await addAlert(organizationId, {
      title,
      message,
      severity,
      category,
      entityType,
      entityId,
    });
    return NextResponse.json({ alert }, { status: 201 });
  } catch (error) {
    console.error("POST /api/analytics failed:", error);
    return NextResponse.json({ error: "Failed to create analytics resource" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const kind = kindOf(req);
    if (kind !== "alerts") {
      return NextResponse.json(
        { error: "Only alerts support PATCH (acknowledge)" },
        { status: 400 },
      );
    }
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }
    const alert = await acknowledgeAlert(id, organizationId);
    if (!alert) {
      return NextResponse.json({ error: "Alert not found" }, { status: 404 });
    }
    return NextResponse.json({ alert });
  } catch (error) {
    console.error("PATCH /api/analytics failed:", error);
    return NextResponse.json({ error: "Failed to acknowledge alert" }, { status: 500 });
  }
}
