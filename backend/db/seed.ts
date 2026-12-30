import pg from "pg";
import { getDirectDatabaseUrl } from "./client";
import { loadBackendEnv } from "./env";
import { hashPassword } from "../../apps/web/src/lib/password";

loadBackendEnv();

const { Client } = pg;

const DEMO_ORG_ID = "00000000-0000-4000-8000-000000000001";
const DEMO_SUBJECT_ID = "00000000-0000-4000-8000-000000000101";
const DEMO_TEACHER_ID = "00000000-0000-4000-8000-000000000201";
const DEMO_STUDENTS_SET_ID = "00000000-0000-4000-8000-000000000301";
const DEMO_ROOM_ID = "00000000-0000-4000-8000-000000000401";
const DEMO_ACTIVITY_ID = "00000000-0000-4000-8000-000000000501";
const DEMO_CONSTRAINT_ID = "00000000-0000-4000-8000-000000000601";
const DEMO_USER_ID = "00000000-0000-4000-8000-000000000701";
const DEMO_STUDENT_ID = "00000000-0000-4000-8000-000000000801";
const DEMO_PASSWORD = "password";

/**
 * Seed the demo organization, principal, staff, student, timetable/constraint
 * data and module sample rows. Safe to call multiple times (uses upserts).
 */
export async function runSeed(client: import("pg").Client): Promise<void> {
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

    // Demo principal user (email: principal@stmarys.demo / password: password)
    const demoPasswordHash = hashPassword(DEMO_PASSWORD);
    await client.query(
      `INSERT INTO users (id, name, email, password_hash, status)
       VALUES ($1, 'Grace Mwangi', 'principal@stmarys.demo', $2, 'active')
       ON CONFLICT (id) DO UPDATE
         SET name = EXCLUDED.name,
             email = EXCLUDED.email,
             password_hash = EXCLUDED.password_hash,
             status = EXCLUDED.status,
             updated_at = now()`,
      [DEMO_USER_ID, demoPasswordHash],
    );

    await client.query(
      `INSERT INTO memberships (organization_id, user_id, role, status)
       VALUES ($1, $2, 'principal', 'active')
       ON CONFLICT (organization_id, user_id) DO UPDATE
         SET role = EXCLUDED.role, status = EXCLUDED.status, updated_at = now()`,
      [DEMO_ORG_ID, DEMO_USER_ID],
    );

    // Demo staff record linked to the principal user
    await client.query(
      `INSERT INTO staff (
         id, organization_id, user_id, first_name, last_name, role, status,
         email, phone, gender, hire_date, id_number, next_of_kin, next_of_kin_phone
       ) VALUES ($1, $2, $3, 'Grace', 'Mwangi', 'principal', 'active',
                 'principal@stmarys.demo', '+254700000001', 'F', '2026-01-15', 'TSC0000001', 'John Mwangi', '+254700000002')
       ON CONFLICT (id) DO UPDATE
         SET first_name = EXCLUDED.first_name, last_name = EXCLUDED.last_name,
             role = EXCLUDED.role, status = EXCLUDED.status, updated_at = now()`,
      ["00000000-0000-4000-8000-000000000702", DEMO_ORG_ID, DEMO_USER_ID],
    );

    // Demo student
    await client.query(
      `INSERT INTO students (
         id, organization_id, admission_number, first_name, last_name, grade, stream, status,
         gender, guardian_name, guardian_phone, fee_balance, attendance_percent, pathway, upi, lan
       ) VALUES ($1, $2, 'ADM-0001', 'Brian', 'Otieno', 'Grade 10', 'STEM', 'active',
                 'M', 'Mary Wanjiku', '+254700000003', 15000, 94.5, 'STEM', '1234567890', 'LAN-0001')
       ON CONFLICT (id) DO UPDATE
         SET first_name = EXCLUDED.first_name, last_name = EXCLUDED.last_name,
             grade = EXCLUDED.grade, stream = EXCLUDED.stream,
             guardian_name = EXCLUDED.guardian_name, guardian_phone = EXCLUDED.guardian_phone,
             fee_balance = EXCLUDED.fee_balance, attendance_percent = EXCLUDED.attendance_percent,
             updated_at = now()`,
      [DEMO_STUDENT_ID, DEMO_ORG_ID],
    );

    // Demo FET teacher and subjects remain as seeded above.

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

    // ---- Attendance ----
    // `attendance_records` has a unique constraint on
    // (organization_id, student_id, date, mark_type), so each demo learner must
    // get a distinct date/mark type. These demo rows exercise the register,
    // the per-class rollup and the follow-up queries.
    const demoAttendanceRows = [
      ['PRESENT', 'MORNING', 100],
      ['ABSENT', 'MORNING', 0],
      ['LATE', 'MORNING', 80],
      ['PRESENT', 'LESSON', 100],
      ['EXCUSED', 'EVENING', 100],
    ];
    for (const [status, markType, percentage] of demoAttendanceRows) {
      await client.query(
        `INSERT INTO attendance_records
           (organization_id, student_id, class_name, date, status, mark_type, attendance_percentage)
         VALUES ($1, $2, $3, CURRENT_DATE, $4, $5, $6)
         ON CONFLICT (organization_id, student_id, date, mark_type) DO UPDATE
           SET status = EXCLUDED.status, attendance_percentage = EXCLUDED.attendance_percentage`,
        [DEMO_ORG_ID, DEMO_STUDENT_ID, 'Grade 10 STEM', status, markType, percentage],
      );
    }
    // A second learner so the class rollup and follow-up list are non-trivial.
    await client.query(
      `INSERT INTO students (
         id, organization_id, admission_number, first_name, last_name, grade, stream, status,
         gender, guardian_name, guardian_phone, fee_balance, attendance_percent, pathway, upi, lan
       ) VALUES ($1, $2, 'ADM-0002', 'Amara', 'Kibet', 'Grade 10', 'STEM', 'active',
                 'F', 'Peter Kosgei', '+254700000004', 15000, 91.0, 'STEM', '9876543210', 'LAN-0002')
       ON CONFLICT (id) DO UPDATE
         SET first_name = EXCLUDED.first_name, last_name = EXCLUDED.last_name,
             grade = EXCLUDED.grade, stream = EXCLUDED.stream,
             guardian_name = EXCLUDED.guardian_name, guardian_phone = EXCLUDED.guardian_phone,
             fee_balance = EXCLUDED.fee_balance, attendance_percent = EXCLUDED.attendance_percent,
             updated_at = now()`,
      ["00000000-0000-4000-8000-000000000802", DEMO_ORG_ID],
    );
    await client.query(
      `INSERT INTO attendance_records
         (organization_id, student_id, class_name, date, status, mark_type, attendance_percentage)
       VALUES ($1, $2, 'Grade 10 STEM', CURRENT_DATE, 'ABSENT', 'MORNING', 0)
       ON CONFLICT DO NOTHING`,
      [DEMO_ORG_ID, "00000000-0000-4000-8000-000000000802"],
    );

    // ---- Learning areas ----
    await client.query(
      `INSERT INTO learning_areas (id, organization_id, name, grade, strand)
       VALUES ($1, $2, 'Mathematics', 'Grade 10', 'Numbers & Algebra'),
       ($3, $2, 'English', 'Grade 10', 'Reading & Comprehension')
       ON CONFLICT DO NOTHING`,
      [
        "00000000-0000-4000-8000-000000000901",
        DEMO_ORG_ID,
        "00000000-0000-4000-8000-000000000902",
      ],
    );

    // ---- Assessments ----
    await client.query(
      `INSERT INTO assessments
         (id, organization_id, learning_area_id, student_id, title, grade, subject, strand, max_score, score, mastery)
       VALUES
         ($1, $2, '00000000-0000-4000-8000-000000000901', $3,
          'Algebra strand task', 'Grade 10', 'Mathematics', 'Numbers & Algebra', 100, 78, 78)
       ON CONFLICT DO NOTHING`,
      [
        "00000000-0000-4000-8000-000000000903",
        DEMO_ORG_ID,
        DEMO_STUDENT_ID,
      ],
    );

    // ---- Announcements ----
    await client.query(
      `INSERT INTO announcements
         (id, organization_id, title, excerpt, audience, author, channel, status, date)
       VALUES
         ($1, $2, 'Term 1 closing day and report collection',
          'Reports will be available on the parent portal from 2:00 PM.',
          'All parents & guardians', 'Grace Mwangi', 'SMS · App', 'PUBLISHED', CURRENT_DATE),
         ($3, $2, 'Senior School pathway orientation',
          'Join us to learn about STEM, Arts & Sports, and Social Sciences pathways.',
          'Grade 9 parents', 'Grace Mwangi', 'SMS · WhatsApp', 'SCHEDULED', CURRENT_DATE + 2)
       ON CONFLICT DO NOTHING`,
      [
        "00000000-0000-4000-8000-000000000904",
        DEMO_ORG_ID,
        "00000000-0000-4000-8000-000000000905",
      ],
    );

    // ---- Admission applications ----
    await client.query(
      `INSERT INTO admission_applications
         (id, organization_id, applicant_name, applying_for, from_school, status, guardian_phone)
       VALUES
         ($1, $2, 'Naomi Wangari', 'Grade 7', 'Riverside Primary', 'AWAITING_REVIEW', '+254712000111'),
         ($3, $2, 'Ibrahim Yusuf', 'Grade 10 · STEM', 'St. Peter''s Academy', 'DOCUMENTS_PENDING', '+254712000112')
       ON CONFLICT DO NOTHING`,
      [
        "00000000-0000-4000-8000-000000000906",
        DEMO_ORG_ID,
        "00000000-0000-4000-8000-000000000907",
      ],
    );

    // ---- Classes ----
    await client.query(
      `INSERT INTO classes (id, organization_id, name, grade)
       VALUES
         ($1, $2, 'Grade 8A', 'Grade 8'),
         ($3, $2, 'Grade 10 STEM', 'Grade 10')
       ON CONFLICT DO NOTHING`,
      [
        "00000000-0000-4000-8000-000000000908",
        DEMO_ORG_ID,
        "00000000-0000-4000-8000-000000000909",
      ],
    );

    // ---- Departments ----
    await client.query(
      `INSERT INTO departments (id, organization_id, name)
       VALUES
         ($1, $2, 'Sciences & Mathematics'),
         ($3, $2, 'Languages')
       ON CONFLICT DO NOTHING`,
      [
        "00000000-0000-4000-8000-000000000910",
        DEMO_ORG_ID,
        "00000000-0000-4000-8000-000000000911",
      ],
    );

    // ---- Payment transactions (seed 2) ----
    await client.query(
      `INSERT INTO payment_transactions
         (id, organization_id, transaction_id, amount, status, description, student_id, method, reference)
       VALUES
         ($1, $2, 'DEMO-TX-0002', 18500, 'COMPLETED', 'Term 1 fee', $3, 'M-Pesa STK', 'DEMO-TX-0002'),
         ($4, $2, 'DEMO-TX-0003', 32000, 'PENDING', 'Term 1 fee', $5, 'Bank', 'DEMO-TX-0003')
       ON CONFLICT (transaction_id) DO NOTHING`,
      [
        "00000000-0000-4000-8000-000000000912",
        DEMO_ORG_ID,
        DEMO_STUDENT_ID,
        "00000000-0000-4000-8000-000000000913",
        DEMO_STUDENT_ID,
      ],
    );

    // ---- Fee structures & invoices (migration 005) ----
    const hasFeeStructures = await client.query(
      `SELECT 1 FROM information_schema.tables WHERE table_name = 'fee_structures'`,
    );
    if (hasFeeStructures.rowCount && hasFeeStructures.rowCount > 0) {
      await client.query(
        `INSERT INTO fee_structures (id, organization_id, name, grade, term, amount)
         VALUES
           ($1, $2, 'Tuition (Day)', 'Grade 10', 'Term 1', 18500),
           ($3, $2, 'Tuition (Boarding)', 'Grade 10', 'Term 1', 32000)
         ON CONFLICT (organization_id, grade, term, name) DO NOTHING`,
        [
          "00000000-0000-4000-8000-000000000921",
          DEMO_ORG_ID,
          "00000000-0000-4000-8000-000000000922",
        ],
      );

      const hasInvoices = await client.query(
        `SELECT 1 FROM information_schema.tables WHERE table_name = 'invoices'`,
      );
      if (hasInvoices.rowCount && hasInvoices.rowCount > 0) {
        // `reference` has only a partial unique index (WHERE reference IS NOT NULL)
        // in migration 005, so ON CONFLICT inference cannot use it. Guard manually.
        const invRefs = await client.query(
          `SELECT reference FROM invoices WHERE reference IN ($1, $2)`,
          ['DEMO-INV-0001', 'DEMO-INV-0002'],
        );
        const existingRefs = new Set(invRefs.rows.map((r) => r.reference));
        const rows: Array<string | number> = [];
        let paramIdx = 1;
        const valuesSql: string[] = [];
        for (const [ref, feeId, status, amount, id] of [
          ['DEMO-INV-0001', "00000000-0000-4000-8000-000000000921", 'COMPLETED', 18500, "00000000-0000-4000-8000-000000000923"],
          ['DEMO-INV-0002', "00000000-0000-4000-8000-000000000922", 'PENDING', 32000, "00000000-0000-4000-8000-000000000924"],
        ] as const) {
          if (existingRefs.has(ref)) continue;
          valuesSql.push(
            `($${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++})`,
          );
          rows.push(
            id,
            DEMO_ORG_ID,
            DEMO_STUDENT_ID,
            'Brian Otieno',
            feeId,
            'Grade 10',
            'Term 1',
            amount,
            status,
            ref,
          );
        }
        if (valuesSql.length > 0) {
          await client.query(
            `INSERT INTO invoices
               (id, organization_id, student_id, student_name, fee_structure_id, grade, term, amount, status, reference)
             VALUES ${valuesSql.join(', ')}`,
            rows,
          );
        }
      }
    }

    await client.query("COMMIT");
    console.log(`Seeded demo organization ${DEMO_ORG_ID} (slug: st-marys-demo).`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

async function seed(): Promise<void> {
  const client = new Client({ connectionString: getDirectDatabaseUrl() });
  await client.connect();

  try {
    await runSeed(client);
  } finally {
    await client.end();
  }
}

// Only auto-run when executed as a CLI script (tsx db/seed.ts).
const isCli = process.argv[1]?.endsWith("seed.ts");
if (isCli) {
  seed().catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  });
}
