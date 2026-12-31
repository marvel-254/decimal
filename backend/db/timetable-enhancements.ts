/**
 * Timetable enhancements service backed by Neon Postgres.
 *
 * Tables: schemes_of_work, lesson_plans, timetable_pathway_assignments
 * (see migration 008).
 *
 * Implements schemes of work creation, daily lesson plans, and senior
 * school pathway scheduling for the CBE timetabling module.
 *
 * All queries are tenant-scoped by organization_id.
 */
import { getSql } from "./client";

export interface SchemeOfWork {
  id: string;
  organizationId: string;
  teacherId: string | null;
  learningAreaId: string | null;
  grade: string;
  strand: string | null;
  term: string;
  year: number;
  weekNumber: number;
  title: string;
  topic: string | null;
  objectives: string | null;
  references: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LessonPlan {
  id: string;
  organizationId: string;
  schemeOfWorkId: string | null;
  teacherId: string | null;
  learningAreaId: string | null;
  grade: string;
  strand: string | null;
  lessonDate: string;
  period: string | null;
  topic: string;
  objectives: string | null;
  learningActivities: string | null;
  resources: string | null;
  assessment: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface TimetablePathwayAssignment {
  id: string;
  organizationId: string;
  timetableId: string;
  pathwayCode: string;
  assignedAt: string;
}

export type PathwayCode = "STEM" | "ARTS" | "SOCIAL_SCIENCES";

const toNumber = (v: unknown): number => (typeof v === "string" ? Number(v) : Number(v ?? 0));

/** ---------- Schemes of work ---------- */

export async function listSchemesOfWork(
  organizationId: string,
  options: { teacherId?: string; grade?: string; term?: string; year?: number } = {},
): Promise<SchemeOfWork[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, teacher_id, learning_area_id, grade, strand,
           term, year, week_number, title, topic, objectives, "references",
           created_at, updated_at
    FROM schemes_of_work
    WHERE organization_id = ${organizationId}::uuid
      ${options.teacherId ? sql`AND teacher_id = ${options.teacherId}::uuid` : sql``}
      ${options.grade ? sql`AND grade = ${options.grade}` : sql``}
      ${options.term ? sql`AND term = ${options.term}` : sql``}
      ${options.year != null ? sql`AND year = ${options.year}::integer` : sql``}
    ORDER BY grade, term, year, week_number, title
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    teacherId: r.teacher_id ?? null,
    learningAreaId: r.learning_area_id ?? null,
    grade: r.grade,
    strand: r.strand ?? null,
    term: r.term,
    year: toNumber(r.year),
    weekNumber: toNumber(r.week_number),
    title: r.title,
    topic: r.topic ?? null,
    objectives: r.objectives ?? null,
    references: r.references ?? null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export async function upsertSchemeOfWork(
  organizationId: string,
  input: {
    id?: string;
    teacherId?: string | null;
    learningAreaId?: string | null;
    grade: string;
    strand?: string | null;
    term: string;
    year?: number;
    weekNumber?: number;
    title: string;
    topic?: string | null;
    objectives?: string | null;
    references?: string | null;
  },
): Promise<SchemeOfWork> {
  const sql = getSql();
  const id = input.id ?? crypto.randomUUID();
  const rows = (await sql`
    INSERT INTO schemes_of_work (
      id, organization_id, teacher_id, learning_area_id, grade, strand, term,
      year, week_number, title, topic, objectives, "references"
    ) VALUES (
      ${id}::uuid,
      ${organizationId}::uuid,
      ${input.teacherId ?? null}::uuid,
      ${input.learningAreaId ?? null}::uuid,
      ${input.grade},
      ${input.strand ?? null},
      ${input.term},
      ${input.year ?? new Date().getFullYear()}::integer,
      ${input.weekNumber ?? 1}::integer,
      ${input.title},
      ${input.topic ?? null},
      ${input.objectives ?? null},
      ${input.references ?? null}
    )
    ON CONFLICT (organization_id, teacher_id, learning_area_id, grade, term, year, week_number)
    DO UPDATE
      SET title = EXCLUDED.title,
          topic = EXCLUDED.topic,
          objectives = EXCLUDED.objectives,
          "references" = EXCLUDED."references",
          strand = EXCLUDED.strand,
          updated_at = now()
    RETURNING id, organization_id, teacher_id, learning_area_id, grade, strand,
              term, year, week_number, title, topic, objectives, "references",
              created_at, updated_at
  `) as any[];
  if (rows.length === 0) throw new Error("Upsert scheme of work returned no rows");
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    teacherId: r.teacher_id ?? null,
    learningAreaId: r.learning_area_id ?? null,
    grade: r.grade,
    strand: r.strand ?? null,
    term: r.term,
    year: toNumber(r.year),
    weekNumber: toNumber(r.week_number),
    title: r.title,
    topic: r.topic ?? null,
    objectives: r.objectives ?? null,
    references: r.references ?? null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

/** ---------- Lesson plans ---------- */

export async function listLessonPlans(
  organizationId: string,
  options: { teacherId?: string; grade?: string; lessonDate?: string; status?: string } = {},
): Promise<LessonPlan[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, scheme_of_work_id, teacher_id, learning_area_id,
           grade, strand, lesson_date, period, topic, objectives,
           learning_activities, resources, assessment, status,
           created_at, updated_at
    FROM lesson_plans
    WHERE organization_id = ${organizationId}::uuid
      ${options.teacherId ? sql`AND teacher_id = ${options.teacherId}::uuid` : sql``}
      ${options.grade ? sql`AND grade = ${options.grade}` : sql``}
      ${options.lessonDate ? sql`AND lesson_date = ${options.lessonDate}::date` : sql``}
      ${options.status ? sql`AND status = ${options.status}` : sql``}
    ORDER BY lesson_date, period
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    schemeOfWorkId: r.scheme_of_work_id ?? null,
    teacherId: r.teacher_id ?? null,
    learningAreaId: r.learning_area_id ?? null,
    grade: r.grade,
    strand: r.strand ?? null,
    lessonDate: String(r.lesson_date),
    period: r.period ?? null,
    topic: r.topic,
    objectives: r.objectives ?? null,
    learningActivities: r.learning_activities ?? null,
    resources: r.resources ?? null,
    assessment: r.assessment ?? null,
    status: r.status,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export async function upsertLessonPlan(
  organizationId: string,
  input: {
    id?: string;
    schemeOfWorkId?: string | null;
    teacherId?: string | null;
    learningAreaId?: string | null;
    grade: string;
    strand?: string | null;
    lessonDate?: string;
    period?: string | null;
    topic: string;
    objectives?: string | null;
    learningActivities?: string | null;
    resources?: string | null;
    assessment?: string | null;
    status?: string;
  },
): Promise<LessonPlan> {
  const sql = getSql();
  const id = input.id ?? crypto.randomUUID();
  const lessonDate = input.lessonDate ?? new Date().toISOString().split("T")[0];
  const rows = (await sql`
    INSERT INTO lesson_plans (
      id, organization_id, scheme_of_work_id, teacher_id, learning_area_id,
      grade, strand, lesson_date, period, topic, objectives, learning_activities,
      resources, assessment, status
    ) VALUES (
      ${id}::uuid,
      ${organizationId}::uuid,
      ${input.schemeOfWorkId ?? null}::uuid,
      ${input.teacherId ?? null}::uuid,
      ${input.learningAreaId ?? null}::uuid,
      ${input.grade},
      ${input.strand ?? null},
      ${lessonDate}::date,
      ${input.period ?? null},
      ${input.topic},
      ${input.objectives ?? null},
      ${input.learningActivities ?? null},
      ${input.resources ?? null},
      ${input.assessment ?? null},
      ${input.status ?? "planned"}
    )
    ON CONFLICT (organization_id, teacher_id, lesson_date, period)
    DO UPDATE
      SET scheme_of_work_id = EXCLUDED.scheme_of_work_id,
          learning_area_id = EXCLUDED.learning_area_id,
          grade = EXCLUDED.grade,
          strand = EXCLUDED.strand,
          topic = EXCLUDED.topic,
          objectives = EXCLUDED.objectives,
          learning_activities = EXCLUDED.learning_activities,
          resources = EXCLUDED.resources,
          assessment = EXCLUDED.assessment,
          status = EXCLUDED.status,
          updated_at = now()
    RETURNING id, organization_id, scheme_of_work_id, teacher_id,
              learning_area_id, grade, strand, lesson_date, period, topic,
              objectives, learning_activities, resources, assessment, status,
              created_at, updated_at
  `) as any[];
  if (rows.length === 0) throw new Error("Upsert lesson plan returned no rows");
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    schemeOfWorkId: r.scheme_of_work_id ?? null,
    teacherId: r.teacher_id ?? null,
    learningAreaId: r.learning_area_id ?? null,
    grade: r.grade,
    strand: r.strand ?? null,
    lessonDate: String(r.lesson_date),
    period: r.period ?? null,
    topic: r.topic,
    objectives: r.objectives ?? null,
    learningActivities: r.learning_activities ?? null,
    resources: r.resources ?? null,
    assessment: r.assessment ?? null,
    status: r.status,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

/** ---------- Timetable pathway assignments ---------- */

export async function listTimetablePathwayAssignments(
  organizationId: string,
): Promise<TimetablePathwayAssignment[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, timetable_id, pathway_code, assigned_at
    FROM timetable_pathway_assignments
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY assigned_at DESC
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    timetableId: r.timetable_id,
    pathwayCode: r.pathway_code,
    assignedAt: String(r.assigned_at),
  }));
}

export async function upsertTimetablePathwayAssignment(
  organizationId: string,
  input: {
    id?: string;
    timetableId: string;
    pathwayCode: PathwayCode;
  },
): Promise<TimetablePathwayAssignment> {
  const sql = getSql();
  const id = input.id ?? crypto.randomUUID();
  const rows = (await sql`
    INSERT INTO timetable_pathway_assignments (
      id, organization_id, timetable_id, pathway_code
    ) VALUES (
      ${id}::uuid,
      ${organizationId}::uuid,
      ${input.timetableId},
      ${input.pathwayCode}
    )
    ON CONFLICT (organization_id, timetable_id, pathway_code)
    DO UPDATE
      SET assigned_at = now()
    RETURNING id, organization_id, timetable_id, pathway_code, assigned_at
  `) as any[];
  if (rows.length === 0) throw new Error("Upsert timetable pathway assignment returned no rows");
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    timetableId: r.timetable_id,
    pathwayCode: r.pathway_code,
    assignedAt: String(r.assigned_at),
  };
}
