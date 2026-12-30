/**
 * Communication API routes
 * GET  : List announcements (optional ?status=)
 * POST : Create an announcement
 */
import { NextRequest, NextResponse } from "next/server";
import { getAnnouncements, addAnnouncement } from "@/services/communicationService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const status = req.nextUrl.searchParams.get("status") as
      | "DRAFT"
      | "SCHEDULED"
      | "PUBLISHED"
      | undefined;
    const announcements = await getAnnouncements(organizationId, status);
    return NextResponse.json({ announcements });
  } catch (error) {
    console.error("GET /api/communication failed:", error);
    return NextResponse.json({ error: "Failed to fetch announcements" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { title, excerpt, audience, author, channel, status, date } =
      body as {
        title?: string;
        excerpt?: string | null;
        audience?: string | null;
        author?: string | null;
        channel?: "In-app" | "SMS" | "WhatsApp" | "Email";
        status?: "DRAFT" | "SCHEDULED" | "PUBLISHED";
        date?: string | null;
      };
    if (!title) {
      return NextResponse.json({ error: "title is required" }, { status: 400 });
    }
    const announcement = await addAnnouncement(organizationId, {
      title,
      excerpt: excerpt ?? null,
      audience: audience ?? null,
      author: author ?? null,
      channel: channel ?? "In-app",
      status: status ?? "DRAFT",
      date: date ?? null,
    });
    return NextResponse.json({ announcement }, { status: 201 });
  } catch (error) {
    console.error("POST /api/communication failed:", error);
    return NextResponse.json({ error: "Failed to create announcement" }, { status: 500 });
  }
}
