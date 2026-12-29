/**
 * Next.js API route — fetch one generated timetable (with its JSON schedule).
 * The schedule was snapshotted to `fet_timetables.schedule` by the 004 migration
 * when the timetable was generated.
 *
 * Query params: ?organizationId=<uuid> (required)
 */
import { NextResponse } from "next/server";
import { isValidOrganizationId, getTimetableForOrganization } from "@/lib/timetable";

export const runtime = "nodejs";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ timetableId: string }> },
) {
  try {
    const { timetableId } = await ctx.params;
    const organizationId = new URL(req.url).searchParams.get("organizationId");

    if (!organizationId) {
      return NextResponse.json({ error: "organizationId query param is required" }, { status: 400 });
    }
    if (!isValidOrganizationId(organizationId)) {
      return NextResponse.json({ error: "organizationId must be a valid UUID" }, { status: 400 });
    }

    const record = await getTimetableForOrganization(organizationId, timetableId);
    if (!record) return NextResponse.json({ error: "Timetable not found" }, { status: 404 });

    return NextResponse.json(record, { status: 200 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}
