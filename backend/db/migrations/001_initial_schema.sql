-- Decimal initial Postgres schema (Neon / Lakebase Postgres)
-- Mirrors the multi-tenant school management domain and FET timetable tables.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS _decimal_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TYPE member_role AS ENUM (
  'super_admin',
  'principal',
  'teacher',
  'finance',
  'admissions_officer',
  'secretary',
  'parent',
  'timetable_manager'
);

CREATE TYPE organization_status AS ENUM (
  'pending',
  'approved',
  'active',
  'suspended',
  'archived'
);

CREATE TYPE user_status AS ENUM ('active', 'invited', 'suspended');
CREATE TYPE membership_status AS ENUM ('active', 'inactive');
CREATE TYPE staff_status AS ENUM ('active', 'inactive');
CREATE TYPE student_status AS ENUM ('active', 'inactive', 'alumni');

CREATE TYPE students_set_type AS ENUM (
  'STUDENTS_SET',
  'STUDENTS_YEAR',
  'STUDENTS_GROUP',
  'STUDENTS_SUBGROUP'
);

CREATE TYPE timetable_status AS ENUM ('SOLVED', 'TIMEOUT', 'UNSOLVABLE');
CREATE TYPE payment_status AS ENUM ('PENDING', 'COMPLETED', 'FAILED');

CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  status organization_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text,
  status user_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX users_email_unique_idx
  ON users (lower(email))
  WHERE email IS NOT NULL;

CREATE TABLE memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  role member_role NOT NULL,
  status membership_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT memberships_organization_user_unique UNIQUE (organization_id, user_id)
);

CREATE INDEX memberships_organization_user_idx
  ON memberships (organization_id, user_id);
CREATE INDEX memberships_user_idx ON memberships (user_id);

CREATE TABLE staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  user_id uuid REFERENCES users (id) ON DELETE SET NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  role member_role NOT NULL,
  status staff_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX staff_organization_idx ON staff (organization_id);
CREATE INDEX staff_user_idx ON staff (user_id);

CREATE TABLE students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  admission_number text NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  status student_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT students_organization_admission_number_unique
    UNIQUE (organization_id, admission_number)
);

CREATE INDEX students_organization_idx ON students (organization_id);

-- FET timetabling integration tables -----------------------------------------

CREATE TABLE fet_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  subject_name text NOT NULL,
  duration integer NOT NULL DEFAULT 1 CHECK (duration >= 0),
  total_duration integer NOT NULL DEFAULT 1 CHECK (total_duration >= 0),
  active boolean NOT NULL DEFAULT true,
  comments text,
  teachers_names text[] NOT NULL DEFAULT '{}',
  students_names text[] NOT NULL DEFAULT '{}',
  activity_tags_names text[] NOT NULL DEFAULT '{}',
  activity_group_id integer NOT NULL DEFAULT 0,
  n_total_students integer NOT NULL DEFAULT 0 CHECK (n_total_students >= 0),
  compute_n_total_students boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX fet_activities_organization_idx ON fet_activities (organization_id);

CREATE TABLE fet_teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  target_number_of_hours integer NOT NULL DEFAULT 0,
  comments text,
  qualified_subjects text[] NOT NULL DEFAULT '{}',
  activities_for_teacher integer[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX fet_teachers_organization_idx ON fet_teachers (organization_id);

CREATE TABLE fet_students_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  number_of_students integer NOT NULL DEFAULT 0 CHECK (number_of_students >= 0),
  type students_set_type NOT NULL DEFAULT 'STUDENTS_SET',
  comments text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX fet_students_sets_organization_idx
  ON fet_students_sets (organization_id);

CREATE TABLE fet_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  capacity integer NOT NULL DEFAULT 0 CHECK (capacity >= 0),
  building text NOT NULL DEFAULT '',
  building_index integer NOT NULL DEFAULT 0,
  comments text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX fet_rooms_organization_idx ON fet_rooms (organization_id);

CREATE TABLE fet_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  comments text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX fet_subjects_organization_idx ON fet_subjects (organization_id);

CREATE TABLE fet_constraints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  constraint_type text NOT NULL,
  weight_percentage smallint NOT NULL DEFAULT 50
    CHECK (weight_percentage IN (0, 1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100)),
  active boolean NOT NULL DEFAULT true,
  comments text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX fet_constraints_organization_idx
  ON fet_constraints (organization_id);
CREATE INDEX fet_constraints_organization_type_idx
  ON fet_constraints (organization_id, constraint_type);

CREATE TABLE fet_timetables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  timetable_id text NOT NULL UNIQUE,
  status timetable_status NOT NULL,
  activities_scheduled integer NOT NULL DEFAULT 0 CHECK (activities_scheduled >= 0),
  constraints_satisfied integer NOT NULL DEFAULT 0 CHECK (constraints_satisfied >= 0),
  constraints_violated integer NOT NULL DEFAULT 0 CHECK (constraints_violated >= 0),
  generation_time_ms integer NOT NULL DEFAULT 0 CHECK (generation_time_ms >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX fet_timetables_organization_idx
  ON fet_timetables (organization_id);
CREATE INDEX fet_timetables_organization_created_idx
  ON fet_timetables (organization_id, created_at DESC);

-- Supporting domain tables from docs/DECIMAL_DATABASE_DESIGN.md ---------------

CREATE TABLE organization_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL UNIQUE REFERENCES organizations (id) ON DELETE CASCADE,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  transaction_id text NOT NULL UNIQUE,
  amount numeric(12, 2) NOT NULL CHECK (amount >= 0),
  status payment_status NOT NULL DEFAULT 'PENDING',
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX payment_transactions_organization_idx
  ON payment_transactions (organization_id);

CREATE TABLE ai_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  query_type text NOT NULL,
  input_data text,
  output_data text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ai_logs_organization_idx ON ai_logs (organization_id);
