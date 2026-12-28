/**
 * Next.js API route — FET timetable generation.
 *
 * Delegates to the shared Convex `generateTimetable` action in
 * backend/convex/functions/timetable.ts so web and mobile use the same logic.
 */
import { convex } from "@/lib/convex";
import { api } from "@/convex/_generated/api";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { organizationId, cbeMode, seniorSchoolPath, maxSolvingTimeMs } = body;

    if (!organizationId) {
      return new Response(JSON.stringify({ error: "organizationId is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const result = await convex.action(api.timetable.generateTimetable, {
      organizationId,
      cbeMode,
      seniorSchoolPath,
      maxSolvingTimeMs,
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
