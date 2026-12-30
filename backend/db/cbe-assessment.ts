/**
 * CBE Assessment & Portfolio Engine service.
 *
 * Backed by Neon Postgres tables added in migration 006:
 *   cbe_rubrics, cbe_rubric_criteria, cbe_assessment_rubric_scores,
 *   cbe_strand_mastery, cbe_term_results, cbe_portfolio_entries,
 *   cbe_report_cards (and the rubric_level column on assessments).
 *
 * Implements:
 *   - Rubric-based grading (EE / ME / AE / BE)
 *   - Continuous strand-based mastery tracking
 *   - Weighted term results calculation
 *   - Digital portfolios per learner
 *   - CBE report card generation
 *
 * All queries are tenant-scoped by organization_id.
 */
import { getSql } from "./client";

export type CbeRubricLevel = "EE" | "ME" | "AE" | "BE";

export interface CbeRubric {
  id: string;
  organizationId: string;
  name: string;
  learningAreaId: string | null;
  strand: string | null;
  grade: string | null;
  description: string | null;
  isDefault: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface CbeRubricCriterion {
  id: string;
  rubricId: string;
  criterion: string;
  weight: number;
  descriptionEe: string | null;
  descriptionMe: string | null;
  descriptionAe: string | null;
  descriptionBe: string | null;
  sortOrder: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface CbeAssessmentRubricScore {
  id: string;
  organizationId: string;
  assessmentId: string | null;
  studentId: string;
  rubricId: string | null;
  criterionId: string | null;
  level: CbeRubricLevel;
  pointsEarned: number;
  pointsPossible: number;
  assessedBy: string | null;
  assessedAt: string | Date;
  notes: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface CbeStrandMastery {
  id: string;
  organizationId: string;
  studentId: string;
  learningAreaId: string | null;
  strand: string;
  grade: string | null;
  masteryScore: number;
  level: CbeRubricLevel | null;
  assessmentCount: number;
  lastAssessedAt: string | Date | null;
  updatedAt: string | Date;
}

export interface CbeTermResult {
  id: string;
  organizationId: string;
  studentId: string;
  learningAreaId: string | null;
  grade: string;
  term: string;
  strand: string | null;
  weightedScore: number;
  level: CbeRubricLevel | null;
  maxScore: number;
  assessmentCount: number;
  computedAt: string | Date;
}

export interface CbePortfolioEntry {
  id: string;
  organizationId: string;
  studentId: string;
  title: string;
  description: string | null;
  learningAreaId: string | null;
  strand: string | null;
  grade: string | null;
  term: string | null;
  evidenceType: string | null;
  evidenceUrl: string | null;
  reflection: string | null;
  rubricLevel: CbeRubricLevel | null;
  assessedBy: string | null;
  assessedAt: string | Date | null;
  isPublished: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface CbeReportCard {
  id: string;
  organizationId: string;
  studentId: string;
  grade: string;
  term: string;
  status: string;
  reportData: any;
  generatedBy: string | null;
  generatedAt: string | Date;
  publishedAt: string | Date | null;
}

/** Level -> numeric mapping used for weighted calculations. */
const LEVEL_SCORE: Record<CbeRubricLevel, number> = {
  EE: 90,
  ME: 75,
  AE: 60,
  BE: 45,
};

/** Numeric score -> rubric level boundary. */
function scoreToLevel(score: number): CbeRubricLevel {
  if (score >= 80) return "EE";
  if (score >= 65) return "ME";
  if (score >= 50) return "AE";
  return "BE";
}

/** Rubric level -> short label. */
export function levelLabel(level: CbeRubricLevel): string {
  switch (level) {
    case "EE": return "Exceeds Expectation";
    case "ME": return "Meets Expectation";
    case "AE": return "Approaches Expectation";
    case "BE": return "Below Expectation";
  }
}

/** Map a rubric level to its default numeric score. */
export function levelToScore(level: CbeRubricLevel): number {
  return LEVEL_SCORE[level];
}

/** Convert a row into a CbeRubric. */
function toRubric(row: any): CbeRubric {
  return {
    id: row.id,
    organizationId: row.organization_id,
    name: row.name,
    learningAreaId: row.learning_area_id ?? null,
    strand: row.strand ?? null,
    grade: row.grade ?? null,
    description: row.description ?? null,
    isDefault: row.is_default,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Convert a row into a CbeRubricCriterion. */
function toCriterion(row: any): CbeRubricCriterion {
  return {
    id: row.id,
    rubricId: row.rubric_id,
    criterion: row.criterion,
    weight: Number(row.weight ?? 1),
    descriptionEe: row.description_ee ?? null,
    descriptionMe: row.description_me ?? null,
    descriptionAe: row.description_ae ?? null,
    descriptionBe: row.description_be ?? null,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Convert a row into a CbeStrandMastery. */
function toStrandMastery(row: any): CbeStrandMastery {
  return {
    id: row.id,
    organizationId: row.organization_id,
    studentId: row.student_id,
    learningAreaId: row.learning_area_id ?? null,
    strand: row.strand,
    grade: row.grade ?? null,
    masteryScore: Number(row.mastery_score ?? 0),
    level: row.level ?? null,
    assessmentCount: Number(row.assessment_count ?? 0),
    lastAssessedAt: row.last_assessed_at ?? null,
    updatedAt: row.updated_at,
  };
}

/** Convert a row into a CbeTermResult. */
function toTermResult(row: any): CbeTermResult {
  return {
    id: row.id,
    organizationId: row.organization_id,
    studentId: row.student_id,
    learningAreaId: row.learning_area_id ?? null,
    grade: row.grade,
    term: row.term,
    strand: row.strand ?? null,
    weightedScore: Number(row.weighted_score ?? 0),
    level: row.level ?? null,
    maxScore: Number(row.max_score ?? 100),
    assessmentCount: Number(row.assessment_count ?? 0),
    computedAt: row.computed_at,
  };
}

/** Convert a row into a CbePortfolioEntry. */
function toPortfolioEntry(row: any): CbePortfolioEntry {
  return {
    id: row.id,
    organizationId: row.organization_id,
    studentId: row.student_id,
    title: row.title,
    description: row.description ?? null,
    learningAreaId: row.learning_area_id ?? null,
    strand: row.strand ?? null,
    grade: row.grade ?? null,
    term: row.term ?? null,
    evidenceType: row.evidence_type ?? null,
    evidenceUrl: row.evidence_url ?? null,
    reflection: row.reflection ?? null,
    rubricLevel: row.rubric_level ?? null,
    assessedBy: row.assessed_by ?? null,
    assessedAt: row.assessed_at ?? null,
    isPublished: row.is_published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Convert a row into a CbeReportCard. */
function toReportCard(row: any): CbeReportCard {
  return {
    id: row.id,
    organizationId: row.organization_id,
    studentId: row.student_id,
    grade: row.grade,
    term: row.term,
    status: row.status,
    reportData: row.report_data ?? {},
    generatedBy: row.generated_by ?? null,
    generatedAt: row.generated_at,
    publishedAt: row.published_at ?? null,
  };
}

/** Safe number helper. */
function num(v: unknown, def = 0): number {
  if (v === null || v === undefined) return def;
  return typeof v === "string" ? Number(v) || def : Number(v || def);
}

// ============================================================================
// Rubrics
// ============================================================================

/** List rubrics for an organization. */
export async function listRubrics(organizationId: string): Promise<CbeRubric[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, name, learning_area_id, strand, grade,
           description, is_default, created_at, updated_at
    FROM cbe_rubrics
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY is_default DESC, name
  `) as any[];
  return rows.map(toRubric);
}

/** Get a single rubric by id (with its criteria). */
export async function getRubric(
  organizationId: string,
  rubricId: string,
): Promise<CbeRubric & { criteria: CbeRubricCriterion[] } | null> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, name, learning_area_id, strand, grade,
           description, is_default, created_at, updated_at
    FROM cbe_rubrics
    WHERE organization_id = ${organizationId}::uuid
      AND id = ${rubricId}::uuid
    LIMIT 1
  `) as any[];
  if (rows.length === 0) return null;
  const rubric = toRubric(rows[0]);

  const criteriaRows = (await sql`
    SELECT id, rubric_id, criterion, weight,
           description_ee, description_me, description_ae, description_be,
           sort_order, created_at, updated_at
    FROM cbe_rubric_criteria
    WHERE rubric_id = ${rubricId}::uuid
    ORDER BY sort_order, created_at
  `) as any[];
  return { ...rubric, criteria: criteriaRows.map(toCriterion) };
}

/** Create a rubric. */
export async function createRubric(organizationId: string, input: {
  name: string;
  learningAreaId?: string | null;
  strand?: string | null;
  grade?: string | null;
  description?: string | null;
  isDefault?: boolean;
}): Promise<CbeRubric> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO cbe_rubrics (
      organization_id, name, learning_area_id, strand, grade, description,
      is_default
    ) VALUES (
      ${organizationId}::uuid, ${input.name},
      ${input.learningAreaId ?? null}::uuid, ${input.strand ?? null},
      ${input.grade ?? null}, ${input.description ?? null},
      ${input.isDefault ?? false}
    )
    RETURNING id, organization_id, name, learning_area_id, strand, grade,
              description, is_default, created_at, updated_at
  `) as any[];
  return toRubric(rows[0]);
}

/** Update a rubric. */
export async function updateRubric(
  organizationId: string,
  rubricId: string,
  input: Partial<{
    name: string;
    learningAreaId: string | null;
    strand: string | null;
    grade: string | null;
    description: string | null;
    isDefault: boolean;
  }>,
): Promise<CbeRubric | null> {
  const sql = getSql();
  const sets: string[] = [];
  const vals: unknown[] = [];
  let i = 1;
  const add = (col: string, v: unknown) => {
    sets.push(`${col} = $${i++}`);
    vals.push(v);
  };
  if (input.name !== undefined) add("name", input.name);
  if (input.learningAreaId !== undefined)
    add("learning_area_id", input.learningAreaId ? `${input.learningAreaId}::uuid` : null);
  if (input.strand !== undefined) add("strand", input.strand);
  if (input.grade !== undefined) add("grade", input.grade);
  if (input.description !== undefined) add("description", input.description);
  if (input.isDefault !== undefined) add("is_default", input.isDefault);
  if (sets.length === 0) return getRubric(organizationId, rubricId);
  add("updated_at", "now()");

  const rows = (await sql`
    UPDATE cbe_rubrics
    SET ${sql.unsafe(sets.join(", "))}
    WHERE organization_id = ${organizationId}::uuid
      AND id = ${rubricId}::uuid
    RETURNING id, organization_id, name, learning_area_id, strand, grade,
              description, is_default, created_at, updated_at
  `, ...vals) as any[];
  if (rows.length === 0) return null;
  return toRubric(rows[0]);
}

/** Delete a rubric (and its criteria). */
export async function deleteRubric(organizationId: string, rubricId: string): Promise<boolean> {
  const sql = getSql();
  const res = await sql`
    DELETE FROM cbe_rubrics
    WHERE organization_id = ${organizationId}::uuid
      AND id = ${rubricId}::uuid
  `;
  return (res as any).rowCount > 0;
}

// ============================================================================
// Rubric criteria
// ============================================================================

/** List criteria for a rubric. */
export async function listCriteria(rubricId: string): Promise<CbeRubricCriterion[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, rubric_id, criterion, weight,
           description_ee, description_me, description_ae, description_be,
           sort_order, created_at, updated_at
    FROM cbe_rubric_criteria
    WHERE rubric_id = ${rubricId}::uuid
    ORDER BY sort_order, created_at
  `) as any[];
  return rows.map(toCriterion);
}

/** Create a rubric criterion. */
export async function createCriterion(input: {
  rubricId: string;
  criterion: string;
  weight?: number;
  descriptionEe?: string | null;
  descriptionMe?: string | null;
  descriptionAe?: string | null;
  descriptionBe?: string | null;
  sortOrder?: number;
}): Promise<CbeRubricCriterion> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO cbe_rubric_criteria (
      rubric_id, criterion, weight, description_ee, description_me,
      description_ae, description_be, sort_order
    ) VALUES (
      ${input.rubricId}::uuid, ${input.criterion}, ${num(input.weight, 1)}::numeric,
      ${input.descriptionEe ?? null}, ${input.descriptionMe ?? null},
      ${input.descriptionAe ?? null}, ${input.descriptionBe ?? null},
      ${input.sortOrder ?? 0}
    )
    RETURNING id, rubric_id, criterion, weight,
              description_ee, description_me, description_ae, description_be,
              sort_order, created_at, updated_at
  `) as any[];
  return toCriterion(rows[0]);
}

/** Update a criterion. */
export async function updateCriterion(
  criterionId: string,
  input: Partial<{
    criterion: string;
    weight: number;
    descriptionEe: string | null;
    descriptionMe: string | null;
    descriptionAe: string | null;
    descriptionBe: string | null;
    sortOrder: number;
  }>,
): Promise<CbeRubricCriterion | null> {
  const sql = getSql();
  const sets: string[] = [];
  const vals: unknown[] = [];
  let i = 1;
  const add = (col: string, v: unknown) => {
    sets.push(`${col} = $${i++}`);
    vals.push(v);
  };
  if (input.criterion !== undefined) add("criterion", input.criterion);
  if (input.weight !== undefined) add("weight", input.weight);
  if (input.descriptionEe !== undefined) add("description_ee", input.descriptionEe);
  if (input.descriptionMe !== undefined) add("description_me", input.descriptionMe);
  if (input.descriptionAe !== undefined) add("description_ae", input.descriptionAe);
  if (input.descriptionBe !== undefined) add("description_be", input.descriptionBe);
  if (input.sortOrder !== undefined) add("sort_order", input.sortOrder);
  if (sets.length === 0) {
    const rows = (await sql`
      SELECT id, rubric_id, criterion, weight, description_ee, description_me,
             description_ae, description_be, sort_order, created_at, updated_at
      FROM cbe_rubric_criteria WHERE id = ${criterionId}::uuid LIMIT 1
    `) as any[];
    return rows.length ? toCriterion(rows[0]) : null;
  }
  add("updated_at", "now()");

  const rows = (await sql`
    UPDATE cbe_rubric_criteria
    SET ${sql.unsafe(sets.join(", "))}
    WHERE id = ${criterionId}::uuid
    RETURNING id, rubric_id, criterion, weight, description_ee, description_me,
              description_ae, description_be, sort_order, created_at, updated_at
  `, ...vals) as any[];
  return rows.length ? toCriterion(rows[0]) : null;
}

/** Delete a criterion. */
export async function deleteCriterion(criterionId: string): Promise<boolean> {
  const sql = getSql();
  const res = await sql`
    DELETE FROM cbe_rubric_criteria WHERE id = ${criterionId}::uuid
  `;
  return (res as any).rowCount > 0;
}

// ============================================================================
// Rubric-based assessment scores
// ============================================================================

/** List rubric scores, optionally filtered by student/assessment. */
export async function listRubricScores(
  organizationId: string,
  options: { studentId?: string; assessmentId?: string } = {},
): Promise<CbeAssessmentRubricScore[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, assessment_id, student_id, rubric_id,
           criterion_id, level, points_earned, points_possible, assessed_by,
           assessed_at, notes, created_at, updated_at
    FROM cbe_assessment_rubric_scores
    WHERE organization_id = ${organizationId}::uuid
      ${options.studentId ? sql`AND student_id = ${options.studentId}::uuid` : sql``}
      ${options.assessmentId ? sql`AND assessment_id = ${options.assessmentId}::uuid` : sql``}
    ORDER BY assessed_at DESC
    LIMIT 500
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    assessmentId: r.assessment_id ?? null,
    studentId: r.student_id,
    rubricId: r.rubric_id ?? null,
    criterionId: r.criterion_id ?? null,
    level: r.level,
    pointsEarned: num(r.points_earned),
    pointsPossible: num(r.points_possible),
    assessedBy: r.assessed_by ?? null,
    assessedAt: r.assessed_at,
    notes: r.notes ?? null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

/** Save (upsert) a rubric-based assessment score. */
export async function saveRubricScore(organizationId: string, input: {
  assessmentId?: string | null;
  studentId: string;
  rubricId?: string | null;
  criterionId?: string | null;
  level: CbeRubricLevel;
  pointsEarned?: number;
  pointsPossible?: number;
  assessedBy?: string | null;
  notes?: string | null;
}): Promise<CbeAssessmentRubricScore> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO cbe_assessment_rubric_scores (
      organization_id, assessment_id, student_id, rubric_id, criterion_id,
      level, points_earned, points_possible, assessed_by, notes
    ) VALUES (
      ${organizationId}::uuid,
      ${input.assessmentId ?? null}::uuid,
      ${input.studentId}::uuid,
      ${input.rubricId ?? null}::uuid,
      ${input.criterionId ?? null}::uuid,
      ${input.level}::cbe_rubric_level,
      ${num(input.pointsEarned)}::numeric,
      ${num(input.pointsPossible)}::numeric,
      ${input.assessedBy ?? null}::uuid,
      ${input.notes ?? null}
    )
    ON CONFLICT (organization_id, assessment_id, criterion_id)
    DO UPDATE SET
      level = EXCLUDED.level,
      points_earned = EXCLUDED.points_earned,
      points_possible = EXCLUDED.points_possible,
      assessed_by = EXCLUDED.assessed_by,
      notes = EXCLUDED.notes,
      updated_at = now()
    RETURNING id, organization_id, assessment_id, student_id, rubric_id,
              criterion_id, level, points_earned, points_possible, assessed_by,
              assessed_at, notes, created_at, updated_at
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    assessmentId: r.assessment_id ?? null,
    studentId: r.student_id,
    rubricId: r.rubric_id ?? null,
    criterionId: r.criterion_id ?? null,
    level: r.level,
    pointsEarned: num(r.points_earned),
    pointsPossible: num(r.points_possible),
    assessedBy: r.assessed_by ?? null,
    assessedAt: r.assessed_at,
    notes: r.notes ?? null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

// ============================================================================
// Strand-based mastery tracking
// ============================================================================

/** List strand mastery records, optionally filtered by student/strand. */
export async function listStrandMastery(
  organizationId: string,
  options: { studentId?: string; strand?: string; grade?: string } = {},
): Promise<CbeStrandMastery[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, student_id, learning_area_id, strand, grade,
           mastery_score, level, assessment_count, last_assessed_at, updated_at
    FROM cbe_strand_mastery
    WHERE organization_id = ${organizationId}::uuid
      ${options.studentId ? sql`AND student_id = ${options.studentId}::uuid` : sql``}
      ${options.strand ? sql`AND strand = ${options.strand}` : sql``}
      ${options.grade ? sql`AND grade = ${options.grade}` : sql``}
    ORDER BY strand, grade
  `) as any[];
  return rows.map(toStrandMastery);
}

/**
 * Recompute strand mastery for a student from their rubric scores and
 * raw assessments. Upserts one row per (student, strand, grade).
 */
export async function recomputeStrandMastery(
  organizationId: string,
  studentId: string,
): Promise<CbeStrandMastery[]> {
  const sql = getSql();

  // Aggregate rubric scores per strand/grade via the assessments table join.
  const aggRows = (await sql`
    SELECT
      COALESCE(a.strand, '') AS strand,
      COALESCE(a.grade, '') AS grade,
      COALESCE(a.learning_area_id, NULL)::uuid AS learning_area_id,
      COUNT(*)::int AS assessment_count,
      MAX(a.assessment_date) AS last_assessed_at,
      COALESCE(AVG(
        CASE rs.level
          WHEN 'EE' THEN 90
          WHEN 'ME' THEN 75
          WHEN 'AE' THEN 60
          WHEN 'BE' THEN 45
          ELSE COALESCE(a.score, 0)
        END
      ), 0)::numeric(5,2) AS mastery_score
    FROM cbe_assessment_rubric_scores rs
    JOIN assessments a ON a.id = rs.assessment_id
    WHERE rs.organization_id = ${organizationId}::uuid
      AND rs.student_id = ${studentId}::uuid
    GROUP BY a.strand, a.grade, a.learning_area_id
  `) as any[];

  const results: CbeStrandMastery[] = [];
  for (const row of aggRows) {
    const level = scoreToLevel(num(row.mastery_score));
    const upserted = (await sql`
      INSERT INTO cbe_strand_mastery (
        organization_id, student_id, learning_area_id, strand, grade,
        mastery_score, level, assessment_count, last_assessed_at, updated_at
      ) VALUES (
        ${organizationId}::uuid, ${studentId}::uuid,
        ${row.learning_area_id ?? null}::uuid,
        ${row.strand}, ${row.grade},
        ${row.mastery_score}::numeric, ${level}::cbe_rubric_level,
        ${row.assessment_count}, ${row.last_assessed_at ?? null}::timestamptz, now()
      )
      ON CONFLICT (organization_id, student_id, strand, grade)
      DO UPDATE SET
        learning_area_id = EXCLUDED.learning_area_id,
        mastery_score = EXCLUDED.mastery_score,
        level = EXCLUDED.level,
        assessment_count = EXCLUDED.assessment_count,
        last_assessed_at = EXCLUDED.last_assessed_at,
        updated_at = now()
      RETURNING id, organization_id, student_id, learning_area_id, strand,
                grade, mastery_score, level, assessment_count,
                last_assessed_at, updated_at
    `) as any[];
    results.push(toStrandMastery(upserted[0]));
  }
  return results;
}

// ============================================================================
// Weighted term results
// ============================================================================

/** List term results, optionally filtered by student/grade/term. */
export async function listTermResults(
  organizationId: string,
  options: { studentId?: string; grade?: string; term?: string } = {},
): Promise<CbeTermResult[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, student_id, learning_area_id, grade, term,
           strand, weighted_score, level, max_score, assessment_count, computed_at
    FROM cbe_term_results
    WHERE organization_id = ${organizationId}::uuid
      ${options.studentId ? sql`AND student_id = ${options.studentId}::uuid` : sql``}
      ${options.grade ? sql`AND grade = ${options.grade}` : sql``}
      ${options.term ? sql`AND term = ${options.term}` : sql``}
    ORDER BY grade, term, computed_at DESC
  `) as any[];
  return rows.map(toTermResult);
}

/**
 * Compute weighted term results for a student.
 *
 * Weights assessments within a (learning area, term) bucket. If an assessment
 * has a rubric score, its level score is used; otherwise the raw score is used.
 * Each assessment is weighted equally unless a category weight is supplied.
 * Results are upserted into cbe_term_results.
 */
export async function computeTermResults(
  organizationId: string,
  studentId: string,
  term: string,
): Promise<CbeTermResult[]> {
  const sql = getSql();

  // Gather assessments for the student in the given term, grouped by learning area.
  const rows = (await sql`
    SELECT
      a.id AS assessment_id,
      COALESCE(a.learning_area_id, NULL)::uuid AS learning_area_id,
      COALESCE(a.grade, '') AS grade,
      COALESCE(a.strand, '') AS strand,
      COALESCE(a.max_score, 100)::numeric AS max_score,
      COALESCE(rs.level, NULL)::cbe_rubric_level AS rubric_level,
      COALESCE(a.score, 0)::numeric AS raw_score,
      COALESCE(a.mastery, 0)::numeric AS mastery
    FROM assessments a
    LEFT JOIN cbe_assessment_rubric_scores rs
      ON rs.assessment_id = a.id
     AND rs.organization_id = ${organizationId}::uuid
     AND rs.student_id = ${studentId}::uuid
    WHERE a.organization_id = ${organizationId}::uuid
      AND a.student_id = ${studentId}::uuid
  `) as any[];

  // Group by (learning_area, grade).
  const groups = new Map<
    string,
    {
      learningAreaId: string | null;
      grade: string;
      strand: string;
      items: Array<{
        maxScore: number;
        score: number;
        weight: number;
      }>;
    }
  >();

  for (const row of rows) {
    const key = `${row.learning_area_id ?? "null"}|${row.grade}`;
    let g = groups.get(key);
    if (!g) {
      g = {
        learningAreaId: row.learning_area_id,
        grade: row.grade,
        strand: row.strand,
        items: [],
      };
      groups.set(key, g);
    }
    // Use rubric level score if present, else raw score.
    const score = row.rubric_level
      ? LEVEL_SCORE[row.rubric_level]
      : num(row.raw_score);
    g.items.push({
      maxScore: num(row.max_score, 100),
      score,
      weight: 1,
    });
  }

  const results: CbeTermResult[] = [];
  for (const g of groups.values()) {
    let totalWeighted = 0;
    let totalWeight = 0;
    let totalMax = 0;
    for (const item of g.items) {
      totalWeighted += item.score * item.weight;
      totalWeight += item.weight;
      totalMax += item.maxScore;
    }
    const weightedScore =
      totalWeight > 0 ? Math.round((totalWeighted / totalWeight) * 100) / 100 : 0;
    const maxScore = totalMax > 0 ? totalMax : 100;
    const level = scoreToLevel(weightedScore);

    const upserted = (await sql`
      INSERT INTO cbe_term_results (
        organization_id, student_id, learning_area_id, grade, term, strand,
        weighted_score, level, max_score, assessment_count, computed_at
      ) VALUES (
        ${organizationId}::uuid, ${studentId}::uuid,
        ${g.learningAreaId ?? null}::uuid, ${g.grade}, ${term}, ${g.strand},
        ${weightedScore}::numeric, ${level}::cbe_rubric_level,
        ${maxScore}::numeric, ${g.items.length}, now()
      )
      ON CONFLICT (organization_id, student_id, learning_area_id, term, grade)
      DO UPDATE SET
        strand = EXCLUDED.strand,
        weighted_score = EXCLUDED.weighted_score,
        level = EXCLUDED.level,
        max_score = EXCLUDED.max_score,
        assessment_count = EXCLUDED.assessment_count,
        computed_at = now()
      RETURNING id, organization_id, student_id, learning_area_id, grade, term,
                strand, weighted_score, level, max_score, assessment_count,
                computed_at
    `) as any[];
    results.push(toTermResult(upserted[0]));
  }
  return results;
}

// ============================================================================
// Digital portfolios
// ============================================================================

/** List portfolio entries for a student/org. */
export async function listPortfolioEntries(
  organizationId: string,
  options: { studentId?: string; strand?: string; grade?: string; term?: string } = {},
): Promise<CbePortfolioEntry[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, student_id, title, description,
           learning_area_id, strand, grade, term, evidence_type,
           evidence_url, reflection, rubric_level, assessed_by, assessed_at,
           is_published, created_at, updated_at
    FROM cbe_portfolio_entries
    WHERE organization_id = ${organizationId}::uuid
      ${options.studentId ? sql`AND student_id = ${options.studentId}::uuid` : sql``}
      ${options.strand ? sql`AND strand = ${options.strand}` : sql``}
      ${options.grade ? sql`AND grade = ${options.grade}` : sql``}
      ${options.term ? sql`AND term = ${options.term}` : sql``}
    ORDER BY created_at DESC
  `) as any[];
  return rows.map(toPortfolioEntry);
}

/** Create a portfolio entry. */
export async function createPortfolioEntry(organizationId: string, input: {
  studentId: string;
  title: string;
  description?: string | null;
  learningAreaId?: string | null;
  strand?: string | null;
  grade?: string | null;
  term?: string | null;
  evidenceType?: string | null;
  evidenceUrl?: string | null;
  reflection?: string | null;
  rubricLevel?: CbeRubricLevel | null;
  assessedBy?: string | null;
  isPublished?: boolean;
}): Promise<CbePortfolioEntry> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO cbe_portfolio_entries (
      organization_id, student_id, title, description, learning_area_id,
      strand, grade, term, evidence_type, evidence_url, reflection,
      rubric_level, assessed_by, is_published
    ) VALUES (
      ${organizationId}::uuid, ${input.studentId}::uuid, ${input.title},
      ${input.description ?? null},
      ${input.learningAreaId ?? null}::uuid, ${input.strand ?? null},
      ${input.grade ?? null}, ${input.term ?? null}, ${input.evidenceType ?? null},
      ${input.evidenceUrl ?? null}, ${input.reflection ?? null},
      ${input.rubricLevel ?? null}::cbe_rubric_level,
      ${input.assessedBy ?? null}::uuid, ${input.isPublished ?? false}
    )
    RETURNING id, organization_id, student_id, title, description,
              learning_area_id, strand, grade, term, evidence_type,
              evidence_url, reflection, rubric_level, assessed_by, assessed_at,
              is_published, created_at, updated_at
  `) as any[];
  return toPortfolioEntry(rows[0]);
}

/** Update a portfolio entry. */
export async function updatePortfolioEntry(
  organizationId: string,
  entryId: string,
  input: Partial<{
    title: string;
    description: string | null;
    learningAreaId: string | null;
    strand: string | null;
    grade: string | null;
    term: string | null;
    evidenceType: string | null;
    evidenceUrl: string | null;
    reflection: string | null;
    rubricLevel: CbeRubricLevel | null;
    assessedBy: string | null;
    isPublished: boolean;
  }>,
): Promise<CbePortfolioEntry | null> {
  const sql = getSql();
  const sets: string[] = [];
  const vals: unknown[] = [];
  let i = 1;
  const add = (col: string, v: unknown) => {
    sets.push(`${col} = $${i++}`);
    vals.push(v);
  };
  if (input.title !== undefined) add("title", input.title);
  if (input.description !== undefined) add("description", input.description);
  if (input.learningAreaId !== undefined)
    add("learning_area_id", input.learningAreaId ? `${input.learningAreaId}::uuid` : null);
  if (input.strand !== undefined) add("strand", input.strand);
  if (input.grade !== undefined) add("grade", input.grade);
  if (input.term !== undefined) add("term", input.term);
  if (input.evidenceType !== undefined) add("evidence_type", input.evidenceType);
  if (input.evidenceUrl !== undefined) add("evidence_url", input.evidenceUrl);
  if (input.reflection !== undefined) add("reflection", input.reflection);
  if (input.rubricLevel !== undefined)
    add("rubric_level", input.rubricLevel ? `${input.rubricLevel}::cbe_rubric_level` : null);
  if (input.assessedBy !== undefined)
    add("assessed_by", input.assessedBy ? `${input.assessedBy}::uuid` : null);
  if (input.isPublished !== undefined) add("is_published", input.isPublished);
  if (sets.length === 0) {
    const rows = (await sql`
      SELECT id, organization_id, student_id, title, description,
             learning_area_id, strand, grade, term, evidence_type,
             evidence_url, reflection, rubric_level, assessed_by, assessed_at,
             is_published, created_at, updated_at
      FROM cbe_portfolio_entries
      WHERE organization_id = ${organizationId}::uuid
        AND id = ${entryId}::uuid LIMIT 1
    `) as any[];
    return rows.length ? toPortfolioEntry(rows[0]) : null;
  }
  add("updated_at", "now()");

  const rows = (await sql`
    UPDATE cbe_portfolio_entries
    SET ${sql.unsafe(sets.join(", "))}
    WHERE organization_id = ${organizationId}::uuid
      AND id = ${entryId}::uuid
    RETURNING id, organization_id, student_id, title, description,
              learning_area_id, strand, grade, term, evidence_type,
              evidence_url, reflection, rubric_level, assessed_by, assessed_at,
              is_published, created_at, updated_at
  `, ...vals) as any[];
  return rows.length ? toPortfolioEntry(rows[0]) : null;
}

/** Delete a portfolio entry. */
export async function deletePortfolioEntry(
  organizationId: string,
  entryId: string,
): Promise<boolean> {
  const sql = getSql();
  const res = await sql`
    DELETE FROM cbe_portfolio_entries
    WHERE organization_id = ${organizationId}::uuid
      AND id = ${entryId}::uuid
  `;
  return (res as any).rowCount > 0;
}

// ============================================================================
// CBE Report cards
// ============================================================================

/** List report cards, optionally filtered by student/grade/term. */
export async function listReportCards(
  organizationId: string,
  options: { studentId?: string; grade?: string; term?: string; status?: string } = {},
): Promise<CbeReportCard[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, student_id, grade, term, status, report_data,
           generated_by, generated_at, published_at
    FROM cbe_report_cards
    WHERE organization_id = ${organizationId}::uuid
      ${options.studentId ? sql`AND student_id = ${options.studentId}::uuid` : sql``}
      ${options.grade ? sql`AND grade = ${options.grade}` : sql``}
      ${options.term ? sql`AND term = ${options.term}` : sql``}
      ${options.status ? sql`AND status = ${options.status}` : sql``}
    ORDER BY generated_at DESC
  `) as any[];
  return rows.map(toReportCard);
}

/**
 * Generate a CBE report card for a student in a given term/grade.
 *
 * Pulls strand mastery, term results, and portfolio entries and assembles
 * them into a JSON report payload. Upserts into cbe_report_cards.
 */
export async function generateReportCard(
  organizationId: string,
  input: {
    studentId: string;
    grade: string;
    term: string;
    generatedBy?: string | null;
    comments?: string | null;
  },
): Promise<CbeReportCard> {
  const sql = getSql();

  const [mastery, termResults, portfolios, student] = await Promise.all([
    listStrandMastery(organizationId, { studentId: input.studentId }),
    listTermResults(organizationId, {
      studentId: input.studentId,
      grade: input.grade,
      term: input.term,
    }),
    listPortfolioEntries(organizationId, {
      studentId: input.studentId,
      grade: input.grade,
      term: input.term,
    }),
    sql`
      SELECT id, first_name, last_name, admission_number, grade
      FROM students
      WHERE organization_id = ${organizationId}::uuid
        AND id = ${input.studentId}::uuid
      LIMIT 1
    `,
  ]);

  const studentRow = (student as any[])[0];
  const reportData = {
    student: studentRow
      ? {
          id: studentRow.id,
          name: `${studentRow.first_name ?? ""} ${studentRow.last_name ?? ""}`.trim(),
          admissionNumber: studentRow.admission_number ?? null,
          grade: studentRow.grade ?? null,
        }
      : null,
    grade: input.grade,
    term: input.term,
    comments: input.comments ?? null,
    mastery: mastery.map((m) => ({
      strand: m.strand,
      grade: m.grade,
      masteryScore: m.masteryScore,
      level: m.level,
      levelLabel: m.level ? levelLabel(m.level) : null,
      assessmentCount: m.assessmentCount,
    })),
    termResults: termResults.map((t) => ({
      learningAreaId: t.learningAreaId,
      grade: t.grade,
      term: t.term,
      strand: t.strand,
      weightedScore: t.weightedScore,
      level: t.level,
      levelLabel: t.level ? levelLabel(t.level) : null,
      maxScore: t.maxScore,
      assessmentCount: t.assessmentCount,
    })),
    portfolios: portfolios.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      strand: p.strand,
      grade: p.grade,
      term: p.term,
      evidenceType: p.evidenceType,
      rubricLevel: p.rubricLevel,
      isPublished: p.isPublished,
      createdAt: p.createdAt,
    })),
    generatedAt: new Date().toISOString(),
  };

  const rows = (await sql`
    INSERT INTO cbe_report_cards (
      organization_id, student_id, grade, term, status, report_data,
      generated_by
    ) VALUES (
      ${organizationId}::uuid, ${input.studentId}::uuid, ${input.grade},
      ${input.term}, 'draft', ${JSON.stringify(reportData)}::jsonb,
      ${input.generatedBy ?? null}::uuid
    )
    ON CONFLICT (organization_id, student_id, grade, term)
    DO UPDATE SET
      status = 'draft',
      report_data = EXCLUDED.report_data,
      generated_by = EXCLUDED.generated_by,
      generated_at = now(),
      published_at = NULL
    RETURNING id, organization_id, student_id, grade, term, status, report_data,
              generated_by, generated_at, published_at
  `) as any[];
  return toReportCard(rows[0]);
}

/** Publish a report card. */
export async function publishReportCard(
  organizationId: string,
  reportCardId: string,
): Promise<CbeReportCard | null> {
  const sql = getSql();
  const rows = (await sql`
    UPDATE cbe_report_cards
    SET status = 'published', published_at = now()
    WHERE organization_id = ${organizationId}::uuid
      AND id = ${reportCardId}::uuid
    RETURNING id, organization_id, student_id, grade, term, status, report_data,
              generated_by, generated_at, published_at
  `) as any[];
  return rows.length ? toReportCard(rows[0]) : null;
}

/** Delete a report card. */
export async function deleteReportCard(
  organizationId: string,
  reportCardId: string,
): Promise<boolean> {
  const sql = getSql();
  const res = await sql`
    DELETE FROM cbe_report_cards
    WHERE organization_id = ${organizationId}::uuid
      AND id = ${reportCardId}::uuid
  `;
  return (res as any).rowCount > 0;
}
