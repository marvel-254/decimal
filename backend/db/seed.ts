import pg from "pg";
import { getDirectDatabaseUrl } from "./client";
import { loadBackendEnv } from "./env";

loadBackendEnv();

const { Client } = pg;

const DEMO_ORG_ID = "00000000-0000-4000-8000-000000000001";
const DEMO_SUBJECT_ID = "00000000-0000-4000-8000-000000000101";
const DEMO_TEACHER_ID = "00000000-0000-4000-8000-000000000201";
const DEMO_STUDENTS_SET_ID = "00000000-0000-4000-8000-000000000301";
const DEMO_ROOM_ID = "00000000-0000-4000-8000-000000000401";
const DEMO_ACTIVITY_ID = "00000000-0000-4000-8000-000000000501";
const DEMO_CONSTRAINT_ID = "00000000-0000-4000-8000-000000000601";

async function seed(): Promise<void> {
  const client = new Client({ connectionString: getDirectDatabaseUrl() });
  await client.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `INSERT INTO organizations (id, name, slug, status)
       VALUES ($1, $2, $3, 'active')
       ON CONFLICT (id) DO UPDATE
         SET name = EXCLUDED.name,
             slug = EXCLUDED.slug,
             status = EXCLUDED.status,
             updated_at = now()`,
      [DEMO_ORG_ID, "St. Mary's High School (Demo)", "st-marys-demo"],
    );

    await client.query(
      `INSERT INTO fet_subjects (id, organization_id, name, comments)
       VALUES ($1, $2, 'Mathematics', 'Demo CBE learning area')
       ON CONFLICT (id) DO UPDATE
         SET name = EXCLUDED.name, comments = EXCLUDED.comments, updated_at = now()`,
      [DEMO_SUBJECT_ID, DEMO_ORG_ID],
    );

    await client.query(
      `INSERT INTO fet_teachers (
         id, organization_id, name, target_number_of_hours, comments,
         qualified_subjects, activities_for_teacher
       ) VALUES ($1, $2, 'Jane Wanjiku', 24, 'Demo teacher', ARRAY['Mathematics'], ARRAY[1])
       ON CONFLICT (id) DO UPDATE
         SET name = EXCLUDED.name,
             target_number_of_hours = EXCLUDED.target_number_of_hours,
             qualified_subjects = EXCLUDED.qualified_subjects,
             activities_for_teacher = EXCLUDED.activities_for_teacher,
             updated_at = now()`,
      [DEMO_TEACHER_ID, DEMO_ORG_ID],
    );

    await client.query(
      `INSERT INTO fet_students_sets (
         id, organization_id, name, number_of_students, type, comments
       ) VALUES ($1, $2, 'Grade 10 STEM', 40, 'STUDENTS_YEAR', 'Demo cohort')
       ON CONFLICT (id) DO UPDATE
         SET name = EXCLUDED.name,
             number_of_students = EXCLUDED.number_of_students,
             type = EXCLUDED.type,
             comments = EXCLUDED.comments,
             updated_at = now()`,
      [DEMO_STUDENTS_SET_ID, DEMO_ORG_ID],
    );

    await client.query(
      `INSERT INTO fet_rooms (
         id, organization_id, name, capacity, building, building_index, comments
       ) VALUES ($1, $2, 'Lab A', 42, 'Science Block', 0, 'Demo laboratory')
       ON CONFLICT (id) DO UPDATE
         SET name = EXCLUDED.name,
             capacity = EXCLUDED.capacity,
             building = EXCLUDED.building,
             building_index = EXCLUDED.building_index,
             comments = EXCLUDED.comments,
             updated_at = now()`,
      [DEMO_ROOM_ID, DEMO_ORG_ID],
    );

    await client.query(
      `INSERT INTO fet_activities (
         id, organization_id, subject_name, duration, total_duration, active,
         comments, teachers_names, students_names, activity_tags_names,
         activity_group_id, n_total_students, compute_n_total_students
       ) VALUES (
         $1, $2, 'Mathematics', 5, 5, true, 'Demo activity',
         ARRAY['Jane Wanjiku'], ARRAY['Grade 10 STEM'], ARRAY['STEM'],
         1, 40, true
       )
       ON CONFLICT (id) DO UPDATE
         SET subject_name = EXCLUDED.subject_name,
             duration = EXCLUDED.duration,
             total_duration = EXCLUDED.total_duration,
             active = EXCLUDED.active,
             comments = EXCLUDED.comments,
             teachers_names = EXCLUDED.teachers_names,
             students_names = EXCLUDED.students_names,
             activity_tags_names = EXCLUDED.activity_tags_names,
             activity_group_id = EXCLUDED.activity_group_id,
             n_total_students = EXCLUDED.n_total_students,
             compute_n_total_students = EXCLUDED.compute_n_total_students,
             updated_at = now()`,
      [DEMO_ACTIVITY_ID, DEMO_ORG_ID],
    );

    await client.query(
      `INSERT INTO fet_constraints (
         id, organization_id, constraint_type, weight_percentage, active, comments
       ) VALUES ($1, $2, 'BasicCompulsoryTime', 80, true, 'Demo constraint')
       ON CONFLICT (id) DO UPDATE
         SET constraint_type = EXCLUDED.constraint_type,
             weight_percentage = EXCLUDED.weight_percentage,
             active = EXCLUDED.active,
             comments = EXCLUDED.comments,
             updated_at = now()`,
      [DEMO_CONSTRAINT_ID, DEMO_ORG_ID],
    );

    await client.query(
      `INSERT INTO organization_settings (organization_id, config)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (organization_id) DO UPDATE
         SET config = EXCLUDED.config, updated_at = now()`,
      [
        DEMO_ORG_ID,
        JSON.stringify({
          cbe_mode: true,
          default_constraint_weights: { BasicCompulsoryTime: 80 },
          senior_school_paths: { stem: 1.0, arts: 1.0, socialSciences: 1.0 },
        }),
      ],
    );

    await client.query("COMMIT");
    console.log(`Seeded demo organization ${DEMO_ORG_ID} (slug: st-marys-demo).`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
});
