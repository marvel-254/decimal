import { getSql } from "./client";
import {
  createFetBridge,
  type FetActivity,
  type FetRoom,
  type FetStudentsSet,
  type FetTeacher,
  type FetTimetableResult,
  type FetBridgeConfig,
} from "../lib/fet-bridge";

export interface GenerateTimetableInput {
  organizationId: string;
  cbeMode?: boolean;
  seniorSchoolPath?: "stem" | "arts" | "social";
  maxSolvingTimeMs?: number;
}

export interface TimetableRecord {
  id: string;
  organizationId: string;
  timetableId: string;
  status: "SOLVED" | "TIMEOUT" | "UNSOLVABLE";
  activitiesScheduled: number;
  constraintsSatisfied: number;
  constraintsViolated: number;
  generationTimeMs: number;
  createdAt: number;
}

export class OrganizationNotFoundError extends Error {
  readonly code = "ORGANIZATION_NOT_FOUND";

  constructor(organizationId: string) {
    super(`Organization not found: ${organizationId}`);
    this.name = "OrganizationNotFoundError";
  }
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidOrganizationId(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

type Row = Record<string, any>;

interface FetActivityRow extends Row {
  id: string;
  subject_name: string;
  duration: number;
  total_duration: number;
  active: boolean;
  comments: string | null;
  teachers_names: string[] | null;
  students_names: string[] | null;
  activity_tags_names: string[] | null;
  activity_group_id: number;
  n_total_students: number;
  compute_n_total_students: boolean;
}

interface FetTeacherRow extends Row {
  name: string;
  target_number_of_hours: number;
  comments: string | null;
  qualified_subjects: string[] | null;
  activities_for_teacher: number[] | null;
}

interface FetStudentsSetRow extends Row {
  name: string;
  number_of_students: number;
  type: FetStudentsSet["type"];
  comments: string | null;
}

interface FetRoomRow extends Row {
  name: string;
  capacity: number;
  building: string;
  building_index: number;
  comments: string | null;
}

interface FetConstraintRow extends Row {
  constraint_type: string;
  weight_percentage: number;
  active: boolean;
  comments: string | null;
}

interface FetTimetableRow extends Row {
  id: string;
  organization_id: string;
  timetable_id: string;
  status: TimetableRecord["status"];
  activities_scheduled: number;
  constraints_satisfied: number;
  constraints_violated: number;
  generation_time_ms: number;
  schedule?: unknown;
  created_at: string | Date;
}

/**
 * Generate a timetable for an organization using the shared FET bridge and
 * persist the result (including the JSON schedule snapshot) in Neon Postgres.
 */
export async function generateTimetableForOrganization(
  input: GenerateTimetableInput,
): Promise<FetTimetableResult & { schedule: unknown }> {
  const { organizationId } = input;
  const sql = getSql();

  const organizationRows = (await sql`
    SELECT id FROM organizations WHERE id = ${organizationId}::uuid LIMIT 1
  `) as Row[];

  if (organizationRows.length === 0) {
    throw new OrganizationNotFoundError(organizationId);
  }

  const [activityRows, teacherRows, studentRows, roomRows, constraintRows] =
    await Promise.all([
      sql`
        SELECT id, subject_name, duration, total_duration, active, comments,
               teachers_names, students_names, activity_tags_names,
               activity_group_id, n_total_students, compute_n_total_students
        FROM fet_activities
        WHERE organization_id = ${organizationId}::uuid
        ORDER BY created_at
      `,
      sql`
        SELECT name, target_number_of_hours, comments, qualified_subjects,
               activities_for_teacher
        FROM fet_teachers
        WHERE organization_id = ${organizationId}::uuid
        ORDER BY created_at
      `,
      sql`
        SELECT name, number_of_students, type, comments
        FROM fet_students_sets
        WHERE organization_id = ${organizationId}::uuid
        ORDER BY created_at
      `,
      sql`
        SELECT name, capacity, building, building_index, comments
        FROM fet_rooms
        WHERE organization_id = ${organizationId}::uuid
        ORDER BY created_at
      `,
      sql`
        SELECT constraint_type, weight_percentage, active, comments
        FROM fet_constraints
        WHERE organization_id = ${organizationId}::uuid
        ORDER BY created_at
      `,
    ]);

  const activities: FetActivity[] = (activityRows as FetActivityRow[]).map((row, index) => ({
    // FET's XML model expects a numeric activity id; database rows use UUIDs,
    // so provide a stable 1-based order for the bridge payload.
    id: index + 1,
    subjectName: row.subject_name,
    duration: row.duration,
    totalDuration: row.total_duration,
    active: row.active,
    comments: row.comments ?? "",
    teachersNames: row.teachers_names ?? [],
    studentsNames: row.students_names ?? [],
    activityTagsNames: row.activity_tags_names ?? [],
    activityGroupId: row.activity_group_id,
    nTotalStudents: row.n_total_students,
    computeNTotalStudents: row.compute_n_total_students,
  }));

  const teachers: FetTeacher[] = (teacherRows as FetTeacherRow[]).map((row) => ({
    name: row.name,
    targetNumberOfHours: row.target_number_of_hours,
    comments: row.comments ?? "",
    qualifiedSubjects: row.qualified_subjects ?? [],
    activitiesForTeacher: row.activities_for_teacher ?? [],
  }));

  const students: FetStudentsSet[] = (studentRows as FetStudentsSetRow[]).map((row) => ({
    name: row.name,
    numberOfStudents: row.number_of_students,
    type: row.type,
    comments: row.comments ?? "",
  }));

  const rooms: FetRoom[] = (roomRows as FetRoomRow[]).map((row) => ({
    name: row.name,
    capacity: row.capacity,
    building: row.building,
    buildingIndex: row.building_index,
    comments: row.comments ?? "",
  }));

  const constraints = (constraintRows as FetConstraintRow[]).map((row) => ({
    constraintType: row.constraint_type,
    weightPercentage: row.weight_percentage,
    active: row.active,
    comments: row.comments ?? "",
  }));

  const config: FetBridgeConfig = {
    cbeMode: input.cbeMode ?? true,
    maxSolvingTimeMs: input.maxSolvingTimeMs ?? 300000,
    seniorSchoolPaths: {
      stem: 1.0,
      arts: 1.0,
      socialSciences: 1.0,
    },
  };

  const bridge = createFetBridge((id: string) => id, config);

  const result = await bridge.generateTimetable({
    activities,
    teachers,
    students,
    rooms,
    constraints,
  });

  await sql`
    INSERT INTO fet_timetables (
      organization_id,
      timetable_id,
      status,
      activities_scheduled,
      constraints_satisfied,
      constraints_violated,
      generation_time_ms,
      schedule
    ) VALUES (
      ${organizationId}::uuid,
      ${result.timetableId},
      ${result.status}::timetable_status,
      ${result.activitiesScheduled.length},
      ${result.constraintsSatisfied},
      ${result.constraintsViolated},
      ${result.generationTimeMs},
      ${JSON.stringify(result.details ?? [])}::jsonb
    )
  `;

  return { ...result, schedule: result.details ?? [] };
}

export async function listTimetablesForOrganization(
  organizationId: string,
): Promise<TimetableRecord[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, timetable_id, status, activities_scheduled,
           constraints_satisfied, constraints_violated, generation_time_ms,
           created_at
    FROM fet_timetables
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY created_at DESC
  `) as FetTimetableRow[];

  return rows.map((row) => ({
    id: row.id,
    organizationId: row.organization_id,
    timetableId: row.timetable_id,
    status: row.status,
    activitiesScheduled: row.activities_scheduled,
    constraintsSatisfied: row.constraints_satisfied,
    constraintsViolated: row.constraints_violated,
    generationTimeMs: row.generation_time_ms,
    createdAt: new Date(row.created_at).getTime(),
  }));
}

/**
 * Fetch a single generated timetable including its JSON schedule snapshot.
 */
export async function getTimetableForOrganization(
  organizationId: string,
  timetableId: string,
): Promise<TimetableRecord & { schedule: unknown } | null> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, timetable_id, status, activities_scheduled,
           constraints_satisfied, constraints_violated, generation_time_ms,
           schedule, created_at
    FROM fet_timetables
    WHERE organization_id = ${organizationId}::uuid
      AND timetable_id = ${timetableId}
    LIMIT 1
  `) as FetTimetableRow[];

  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    id: row.id,
    organizationId: row.organization_id,
    timetableId: row.timetable_id,
    status: row.status,
    activitiesScheduled: row.activities_scheduled,
    constraintsSatisfied: row.constraints_satisfied,
    constraintsViolated: row.constraints_violated,
    generationTimeMs: row.generation_time_ms,
    createdAt: new Date(row.created_at).getTime(),
    schedule: row.schedule ?? [],
  };
}
