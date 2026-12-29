-- Decimal migration 002: Authentication + expanded core entity columns
-- Adds password hashing, staff/student enrichment columns, and staff_subjects.

-- Add password_hash to users
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash text;

-- Enrich staff with contact and payroll fields
ALTER TABLE staff ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS gender text;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS hire_date date;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS salary numeric(14, 2);
ALTER TABLE staff ADD COLUMN IF NOT EXISTS id_number text;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS next_of_kin text;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS next_of_kin_phone text;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS hourly_rate numeric(10, 2);

-- Qualified subjects for staff (normalized join table)
CREATE TABLE IF NOT EXISTS staff_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id uuid NOT NULL REFERENCES staff (id) ON DELETE CASCADE,
  subject_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT staff_subjects_staff_subject_unique UNIQUE (staff_id, subject_name)
);
CREATE INDEX IF NOT EXISTS staff_subjects_staff_idx ON staff_subjects (staff_id);

-- Enrich students with CBE, NEMIS, guardian and finance fields
ALTER TABLE students ADD COLUMN IF NOT EXISTS grade text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS stream text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS gender text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS guardian_name text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS guardian_phone text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS guardian_relation text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS guardian_email text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS dob date;
ALTER TABLE students ADD COLUMN IF NOT EXISTS admission_date date;
ALTER TABLE students ADD COLUMN IF NOT EXISTS fee_balance numeric(14, 2) NOT NULL DEFAULT 0;
ALTER TABLE students ADD COLUMN IF NOT EXISTS attendance_percent numeric(5, 2) NOT NULL DEFAULT 0;
ALTER TABLE students ADD COLUMN IF NOT EXISTS pathway text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS upi text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS lan text;
ALTER TABLE students ADD COLUMN IF NOT EXISTS photo_url text;

-- Index for lookups used by API filters
CREATE INDEX IF NOT EXISTS students_grade_idx ON students (grade);
CREATE INDEX IF NOT EXISTS students_status_idx ON students (status);
CREATE INDEX IF NOT EXISTS students_pathway_idx ON students (pathway);
CREATE INDEX IF NOT EXISTS staff_status_idx ON staff (status);
CREATE INDEX IF NOT EXISTS staff_role_idx ON staff (role);
