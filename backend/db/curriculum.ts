/**
 * CBE Curriculum & Pathway service backed by Neon Postgres.
 *
 * Tables: curriculum_levels, curriculum_pathways, pathway_learning_areas,
 * student_curriculum_tracking, plus extensions to learning_areas.
 *
 * Implements the Kenyan 2-6-3-3-3 curriculum structure:
 *   Pre-Primary (PP1, PP2) -> Lower Primary (G1-G3) -> Upper Primary (G4-G6)
 *   -> Junior Secondary (G7-G9) -> Senior Secondary (G10-G12, pathways: STEM/Arts/Social Sciences)
 *
 * All queries are tenant-scoped by organization_id.
 */
import crypto from "node:crypto";
import { getSql } from "./client";

export interface CurriculumLevel {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  tier: string;
  gradeStart: number;
  gradeEnd: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LearningArea {
  id: string;
  organizationId: string;
  name: string;
  grade: string | null;
  strand: string | null;
  curriculumLevelId: string | null;
  subjectType: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CurriculumPathway {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  description: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PathwayLearningArea {
  id: string;
  organizationId: string;
  pathwayId: string;
  curriculumLevelId: string;
  learningAreaId: string;
  isCompulsory: boolean;
  createdAt: string;
}

export interface StudentCurriculumTracking {
  id: string;
  organizationId: string;
  studentId: string;
  curriculumMode: string;
  pathwayCode: string | null;
  assignedAt: string;
  updatedAt: string;
}

export type CurriculumMode = "8-4-4" | "CBE" | "DUAL";
export type PathwayCode = "STEM" | "ARTS" | "SOCIAL_SCIENCES";

const toNumber = (v: unknown): number => (typeof v === "string" ? Number(v) : Number(v ?? 0));

/** ---------- Curriculum levels ---------- */

export async function listCurriculumLevels(
  organizationId: string,
): Promise<CurriculumLevel[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, code, name, tier, grade_start, grade_end, active,
           created_at, updated_at
    FROM curriculum_levels
    WHERE organization_id = ${organizationId}::uuid
      AND active = true
    ORDER BY tier, grade_start, code
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    code: r.code,
    name: r.name,
    tier: r.tier,
    gradeStart: toNumber(r.grade_start),
    gradeEnd: toNumber(r.grade_end),
    active: r.active,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export async function upsertCurriculumLevel(
  organizationId: string,
  input: {
    id?: string;
    code: string;
    name: string;
    tier: string;
    gradeStart: number;
    gradeEnd: number;
    active?: boolean;
  },
): Promise<CurriculumLevel> {
  const sql = getSql();
  const id = input.id ?? crypto.randomUUID();
  const rows = (await sql`
    INSERT INTO curriculum_levels (
      id, organization_id, code, name, tier, grade_start, grade_end, active
    ) VALUES (
      ${id}::uuid,
      ${organizationId}::uuid,
      ${input.code},
      ${input.name},
      ${input.tier},
      ${input.gradeStart}::integer,
      ${input.gradeEnd}::integer,
      ${input.active ?? true}
    )
    ON CONFLICT (organization_id, code) DO UPDATE
      SET name = EXCLUDED.name,
          tier = EXCLUDED.tier,
          grade_start = EXCLUDED.grade_start,
          grade_end = EXCLUDED.grade_end,
          active = EXCLUDED.active,
          updated_at = now()
    RETURNING id, organization_id, code, name, tier, grade_start, grade_end, active,
              created_at, updated_at
  `) as any[];
  if (rows.length === 0) throw new Error("Upsert curriculum level returned no rows");
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    code: r.code,
    name: r.name,
    tier: r.tier,
    gradeStart: toNumber(r.grade_start),
    gradeEnd: toNumber(r.grade_end),
    active: r.active,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

export async function deleteCurriculumLevel(
  organizationId: string,
  levelId: string,
): Promise<void> {
  const sql = getSql();
  await sql`
    DELETE FROM curriculum_levels
    WHERE id = ${levelId}::uuid
      AND organization_id = ${organizationId}::uuid
  `;
}

/** ---------- Learning areas ---------- */

export async function listLearningAreas(
  organizationId: string,
  options: { grade?: string; strand?: string; tier?: string } = {},
): Promise<LearningArea[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT la.id, la.organization_id, la.name, la.grade, la.strand,
           la.curriculum_level_id, la.subject_type,
           la.created_at, la.updated_at
    FROM learning_areas la
    WHERE la.organization_id = ${organizationId}::uuid
      ${options.grade ? sql`AND la.grade = ${options.grade}` : sql``}
      ${options.strand ? sql`AND la.strand = ${options.strand}` : sql``}
    ORDER BY la.grade, la.name
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    name: r.name,
    grade: r.grade ?? null,
    strand: r.strand ?? null,
    curriculumLevelId: r.curriculum_level_id ?? null,
    subjectType: r.subject_type ?? null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export async function upsertLearningArea(
  organizationId: string,
  input: {
    id?: string;
    name: string;
    grade?: string;
    strand?: string;
    curriculumLevelId?: string | null;
    subjectType?: string | null;
  },
): Promise<LearningArea> {
  const sql = getSql();
  const id = input.id ?? crypto.randomUUID();
  const rows = (await sql`
    INSERT INTO learning_areas (
      id, organization_id, name, grade, strand, curriculum_level_id, subject_type
    ) VALUES (
      ${id}::uuid,
      ${organizationId}::uuid,
      ${input.name},
      ${input.grade ?? null},
      ${input.strand ?? null},
      ${input.curriculumLevelId ?? null}::uuid,
      ${input.subjectType ?? null}
    )
    ON CONFLICT (id) DO UPDATE
      SET name = EXCLUDED.name,
          grade = EXCLUDED.grade,
          strand = EXCLUDED.strand,
          curriculum_level_id = EXCLUDED.curriculum_level_id,
          subject_type = EXCLUDED.subject_type,
          updated_at = now()
    RETURNING id, organization_id, name, grade, strand, curriculum_level_id,
              subject_type, created_at, updated_at
  `) as any[];
  if (rows.length === 0) throw new Error("Upsert learning area returned no rows");
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    name: r.name,
    grade: r.grade ?? null,
    strand: r.strand ?? null,
    curriculumLevelId: r.curriculum_level_id ?? null,
    subjectType: r.subject_type ?? null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

/** ---------- Pathways ---------- */

export async function listCurriculumPathways(
  organizationId: string,
): Promise<CurriculumPathway[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, code, name, description, active,
           created_at, updated_at
    FROM curriculum_pathways
    WHERE organization_id = ${organizationId}::uuid
      AND active = true
    ORDER BY code
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    code: r.code,
    name: r.name,
    description: r.description ?? null,
    active: r.active,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export async function upsertCurriculumPathway(
  organizationId: string,
  input: {
    id?: string;
    code: PathwayCode;
    name: string;
    description?: string | null;
    active?: boolean;
  },
): Promise<CurriculumPathway> {
  const sql = getSql();
  const id = input.id ?? crypto.randomUUID();
  const rows = (await sql`
    INSERT INTO curriculum_pathways (
      id, organization_id, code, name, description, active
    ) VALUES (
      ${id}::uuid,
      ${organizationId}::uuid,
      ${input.code},
      ${input.name},
      ${input.description ?? null},
      ${input.active ?? true}
    )
    ON CONFLICT (organization_id, code) DO UPDATE
      SET name = EXCLUDED.name,
          description = EXCLUDED.description,
          active = EXCLUDED.active,
          updated_at = now()
    RETURNING id, organization_id, code, name, description, active,
              created_at, updated_at
  `) as any[];
  if (rows.length === 0) throw new Error("Upsert curriculum pathway returned no rows");
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    code: r.code,
    name: r.name,
    description: r.description ?? null,
    active: r.active,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

/** ---------- Pathway learning areas ---------- */

export async function listPathwayLearningAreas(
  organizationId: string,
  pathwayId: string,
): Promise<PathwayLearningArea[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, pathway_id, curriculum_level_id, learning_area_id,
           is_compulsory, created_at
    FROM pathway_learning_areas
    WHERE organization_id = ${organizationId}::uuid
      AND pathway_id = ${pathwayId}::uuid
    ORDER BY is_compulsory DESC, created_at
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    pathwayId: r.pathway_id,
    curriculumLevelId: r.curriculum_level_id,
    learningAreaId: r.learning_area_id,
    isCompulsory: r.is_compulsory,
    createdAt: String(r.created_at),
  }));
}

export async function upsertPathwayLearningArea(
  organizationId: string,
  input: {
    id?: string;
    pathwayId: string;
    curriculumLevelId: string;
    learningAreaId: string;
    isCompulsory?: boolean;
  },
): Promise<PathwayLearningArea> {
  const sql = getSql();
  const id = input.id ?? crypto.randomUUID();
  const rows = (await sql`
    INSERT INTO pathway_learning_areas (
      id, organization_id, pathway_id, curriculum_level_id, learning_area_id, is_compulsory
    ) VALUES (
      ${id}::uuid,
      ${organizationId}::uuid,
      ${input.pathwayId}::uuid,
      ${input.curriculumLevelId}::uuid,
      ${input.learningAreaId}::uuid,
      ${input.isCompulsory ?? true}
    )
    ON CONFLICT (organization_id, pathway_id, curriculum_level_id, learning_area_id)
    DO UPDATE
      SET is_compulsory = EXCLUDED.is_compulsory,
          created_at = now()
    RETURNING id, organization_id, pathway_id, curriculum_level_id,
              learning_area_id, is_compulsory, created_at
  `) as any[];
  if (rows.length === 0) throw new Error("Upsert pathway learning area returned no rows");
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    pathwayId: r.pathway_id,
    curriculumLevelId: r.curriculum_level_id,
    learningAreaId: r.learning_area_id,
    isCompulsory: r.is_compulsory,
    createdAt: String(r.created_at),
  };
}

/** ---------- Student curriculum tracking ---------- */

export async function getStudentCurriculumTracking(
  organizationId: string,
  studentId: string,
): Promise<StudentCurriculumTracking | null> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, student_id, curriculum_mode, pathway_code,
           assigned_at, updated_at
    FROM student_curriculum_tracking
    WHERE organization_id = ${organizationId}::uuid
      AND student_id = ${studentId}::uuid
    LIMIT 1
  `) as any[];
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    studentId: r.student_id,
    curriculumMode: r.curriculum_mode,
    pathwayCode: r.pathway_code ?? null,
    assignedAt: String(r.assigned_at),
    updatedAt: String(r.updated_at),
  };
}

export async function upsertStudentCurriculumTracking(
  organizationId: string,
  input: {
    id?: string;
    studentId: string;
    curriculumMode: CurriculumMode;
    pathwayCode?: PathwayCode | null;
  },
): Promise<StudentCurriculumTracking> {
  const sql = getSql();
  const id = input.id ?? crypto.randomUUID();
  const rows = (await sql`
    INSERT INTO student_curriculum_tracking (
      id, organization_id, student_id, curriculum_mode, pathway_code
    ) VALUES (
      ${id}::uuid,
      ${organizationId}::uuid,
      ${input.studentId}::uuid,
      ${input.curriculumMode},
      ${input.pathwayCode ?? null}
    )
    ON CONFLICT (student_id) DO UPDATE
      SET curriculum_mode = EXCLUDED.curriculum_mode,
          pathway_code = EXCLUDED.pathway_code,
          updated_at = now()
    RETURNING id, organization_id, student_id, curriculum_mode, pathway_code,
              assigned_at, updated_at
  `) as any[];
  if (rows.length === 0) throw new Error("Upsert student curriculum tracking returned no rows");
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    studentId: r.student_id,
    curriculumMode: r.curriculum_mode,
    pathwayCode: r.pathway_code ?? null,
    assignedAt: String(r.assigned_at),
    updatedAt: String(r.updated_at),
  };
}

export async function listStudentCurriculumTracking(
  organizationId: string,
): Promise<StudentCurriculumTracking[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, student_id, curriculum_mode, pathway_code,
           assigned_at, updated_at
    FROM student_curriculum_tracking
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY assigned_at DESC
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    studentId: r.student_id,
    curriculumMode: r.curriculum_mode,
    pathwayCode: r.pathway_code ?? null,
    assignedAt: String(r.assigned_at),
    updatedAt: String(r.updated_at),
  }));
}

/** ---------- Senior school pathways with required learning areas ---------- */

export async function getSeniorSchoolPathwaysWithAreas(
  organizationId: string,
): Promise<
  Array<CurriculumPathway & { learningAreas: LearningArea[] }>
> {
  const pathways = await listCurriculumPathways(organizationId);
  const levels = await listCurriculumLevels(organizationId);
  const learningAreas = await listLearningAreas(organizationId);

  // Map senior-secondary levels.
  const seniorLevels = levels.filter(
    (l) => l.tier === "senior_secondary" || l.gradeStart >= 10,
  );

  const result = await Promise.all(
    pathways.map(async (pathway) => {
      const areas = await listPathwayLearningAreas(organizationId, pathway.id);
      const allAreas = new Map(
        learningAreas.map((a) => [a.id, a]),
      );
      const pathwayAreas = areas
        .filter((a) =>
          seniorLevels.some((l) => l.id === a.curriculumLevelId),
        )
        .map((a) => allAreas.get(a.learningAreaId))
        .filter(Boolean) as LearningArea[];

      return { ...pathway, learningAreas: pathwayAreas };
    }),
  );
  return result;
}
