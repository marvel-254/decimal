/**
 * Next.js API route — list FET timetables for an organization.
 *
 * Delegates to the shared Convex `listTimetables` query in
 * backend/convex/functions/timetable.ts.
 */
import { convex } from "@/lib/convex";
import { api } from "@/convex/_generated/api";

export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const organizationId = searchParams.get("organizationId");

    if (!organizationId) {
      return new Response(JSON.stringify({ error: "organizationId is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const result = await convex.query(api.timetable.listTimetables, {
      organizationId,
    });

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: unknown) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
}
