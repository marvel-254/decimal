/**
 * Next.js API route — FET timetable generation.
 *
 * Delegates to the shared Neon Postgres timetable service in
 * backend/db/timetable.ts so web and mobile use the same logic.
 */
import {
  generateTimetableForOrganization,
  isValidOrganizationId,
  OrganizationNotFoundError,
} from "@/lib/timetable";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { organizationId, cbeMode, seniorSchoolPath, maxSolvingTimeMs } = body;

    if (!organizationId) {
      return json({ error: "organizationId is required" }, 400);
    }

    if (!isValidOrganizationId(organizationId)) {
      return json({ error: "organizationId must be a valid UUID" }, 400);
    }

    const result = await generateTimetableForOrganization({
      organizationId,
      cbeMode: typeof cbeMode === "boolean" ? cbeMode : undefined,
      seniorSchoolPath:
        seniorSchoolPath === "stem" ||
        seniorSchoolPath === "arts" ||
        seniorSchoolPath === "social"
          ? seniorSchoolPath
          : undefined,
      maxSolvingTimeMs:
        typeof maxSolvingTimeMs === "number" ? maxSolvingTimeMs : undefined,
    });

    return json(result, 200);
  } catch (err: unknown) {
    if (err instanceof OrganizationNotFoundError) {
      return json({ error: err.message }, 404);
    }
    return json(
      { error: err instanceof Error ? err.message : String(err) },
      500,
    );
  }
}
