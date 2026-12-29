-- Decimal migration 003: Remaining school management modules
-- Adds attendance, assessments, communication, admissions, fees and other
-- domain tables referenced by the web API routes.

-- Enums used by the new module tables
DO $$ BEGIN
  CREATE TYPE attendance_status AS ENUM ('PRESENT', 'ABSENT', 'LATE', 'EXCUSED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE announcement_status AS ENUM ('DRAFT', 'SCHEDULED', 'PUBLISHED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE admission_status AS ENUM ('AWAITING_REVIEW', 'DOCUMENTS_PENDING', 'APPROVED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------- Payment / finance enrichment ----------
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS student_id uuid REFERENCES students (id) ON DELETE SET NULL;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS student_name text;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS grade text;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS method text;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS reference text;

-- ---------- Attendance module ----------
CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  class_name text,
  date date NOT NULL DEFAULT CURRENT_DATE,
  status attendance_status NOT NULL DEFAULT 'PRESENT',
  mark_type text NOT NULL DEFAULT 'MORNING', -- MORNING | LESSON | EVENING
  attendance_percentage numeric(5,2) NOT NULL DEFAULT 100,
  marked_by uuid REFERENCES users (id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT attendance_student_date_marktype_unique
    UNIQUE (organization_id, student_id, date, mark_type)
);
CREATE INDEX IF NOT EXISTS attendance_org_date_idx ON attendance_records (organization_id, date);
CREATE INDEX IF NOT EXISTS attendance_student_idx ON attendance_records (student_id);
CREATE INDEX IF NOT EXISTS attendance_org_class_date_idx ON attendance_records (organization_id, class_name, date);

-- ---------- Academics / Assessment module ----------
CREATE TABLE IF NOT EXISTS learning_areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  grade text,
  strand text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS learning_areas_org_idx ON learning_areas (organization_id);

CREATE TABLE IF NOT EXISTS assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  learning_area_id uuid REFERENCES learning_areas (id) ON DELETE CASCADE,
  student_id uuid REFERENCES students (id) ON DELETE CASCADE,
  title text,
  grade text,
  subject text NOT NULL,
  strand text,
  max_score numeric(6,2) NOT NULL DEFAULT 100,
  score numeric(6,2),
  mastery numeric(5,2),
  assessment_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS assessments_org_idx ON assessments (organization_id);
CREATE INDEX IF NOT EXISTS assessments_student_idx ON assessments (student_id);
CREATE INDEX IF NOT EXISTS assessments_area_idx ON assessments (learning_area_id);

-- ---------- Communication / Announcements module ----------
CREATE TABLE IF NOT EXISTS announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  title text NOT NULL,
  excerpt text,
  audience text,
  author text,
  channel text NOT NULL DEFAULT 'In-app',
  status announcement_status NOT NULL DEFAULT 'DRAFT',
  date timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS announcements_org_idx ON announcements (organization_id);
CREATE INDEX IF NOT EXISTS announcements_org_status_idx ON announcements (organization_id, status);

-- ---------- Admissions module ----------
CREATE TABLE IF NOT EXISTS admission_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  applicant_name text NOT NULL,
  applying_for text NOT NULL,
  from_school text,
  submitted date NOT NULL DEFAULT CURRENT_DATE,
  status admission_status NOT NULL DEFAULT 'AWAITING_REVIEW',
  score text,
  guardian_name text,
  guardian_phone text,
  exam_score numeric(6,2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admission_apps_org_idx ON admission_applications (organization_id);
CREATE INDEX IF NOT EXISTS admission_apps_org_status_idx ON admission_applications (organization_id, status);

-- ---------- Class registers (for attendance grids) ----------
CREATE TABLE IF NOT EXISTS classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  grade text,
  head_teacher_id uuid REFERENCES staff (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT classes_org_name_unique UNIQUE (organization_id, name)
);
CREATE INDEX IF NOT EXISTS classes_org_idx ON classes (organization_id);

-- ---------- Departments (for staff dashboard) ----------
CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT departments_org_name_unique UNIQUE (organization_id, name)
);
CREATE INDEX IF NOT EXISTS departments_org_idx ON departments (organization_id);
