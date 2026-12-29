import { query } from "@/lib/db";

export interface LearningArea {
  id: string;
  name: string;
  grade: string;
  strand: string;
}

export interface Assessment {
  id: string;
  subject: string;
  grade: string;
  strand: string;
  title: string;
  mastery: number;
  score: number;
  max_score: number;
  assessment_date: string;
}

export async function getLearningAreas(orgId: string): Promise<LearningArea[]> {
  const rows = await query<LearningArea>`
    SELECT id, name, grade, strand
      FROM learning_areas
     WHERE organization_id = ${orgId}
     ORDER BY grade, name
  `;
  return rows;
}

export async function getAssessments(orgId: string): Promise<{ assessments: Assessment[] }> {
  const rows = await query<Assessment>`
    SELECT id,
           subject,
           grade,
           strand,
           COALESCE(title, subject) AS title,
           COALESCE(mastery, score, 0)::numeric(5,2)::text AS mastery,
           COALESCE(score, 0)::numeric(6,2)::text AS score,
           max_score::numeric(6,2)::text AS max_score,
           COALESCE(assessment_date::text, '') AS assessment_date
      FROM assessments
     WHERE organization_id = ${orgId}
     ORDER BY assessment_date DESC
     LIMIT 300
  `;
  return { assessments: rows };
}
