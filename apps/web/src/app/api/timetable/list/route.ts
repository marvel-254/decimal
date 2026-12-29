/**
 * Next.js API route — list FET timetables for an organization.
 *
 * Delegates to the shared Neon Postgres timetable service in
 * backend/db/timetable.ts.
 */
import {
  isValidOrganizationId,
  listTimetablesForOrganization,
} from "@/lib/timetable";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const organizationId = searchParams.get("organizationId");

    if (!organizationId) {
      return json({ error: "organizationId is required" }, 400);
    }

    if (!isValidOrganizationId(organizationId)) {
      return json({ error: "organizationId must be a valid UUID" }, 400);
    }

    const result = await listTimetablesForOrganization(organizationId);
    return json(result, 200);
  } catch (err: unknown) {
    return json(
      { error: err instanceof Error ? err.message : String(err) },
      500,
    );
  }
}
