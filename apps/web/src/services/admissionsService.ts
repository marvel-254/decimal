import { query } from "@/lib/db";

export interface AdmissionApplication {
  id: string;
  name: string;
  applyingFor: string;
  from: string;
  submitted: string;
  status: string;
  score: string;
}

export async function getAdmissionApplications(orgId: string): Promise<AdmissionApplication[]> {
  const rows = await query<AdmissionApplication>`
    SELECT id,
           applicant_name AS name,
           applying_for AS "applyingFor",
           COALESCE(from_school, '') AS from,
           TO_CHAR(submitted, 'DD Mon YYYY') AS submitted,
           status::text AS status,
           COALESCE(score, '') AS score
      FROM admission_applications
     WHERE organization_id = ${orgId}
     ORDER BY submitted DESC
  `;
  return rows;
}
