-- Decimal migration 006: Timetabling enhancements (Module 4)
-- Schemes of work, daily lesson plans, and senior school pathway scheduling
-- tables for the CBE timetabling module.
-- All tables are tenant-scoped via organization_id.

-- ---------- Schemes of work ----------
CREATE TABLE IF NOT EXISTS schemes_of_work (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  teacher_id uuid REFERENCES staff (id) ON DELETE SET NULL,
  learning_area_id uuid REFERENCES learning_areas (id) ON DELETE SET NULL,
  grade text NOT NULL,
  strand text,
  term text NOT NULL,
  year integer NOT NULL DEFAULT EXTRACT(YEAR FROM now())::int,
  week_number integer NOT NULL DEFAULT 1 CHECK (week_number >= 1 AND week_number <= 52),
  title text NOT NULL,
  topic text,
  objectives text,
  "references" text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT schemes_of_work_unique
    UNIQUE (organization_id, teacher_id, learning_area_id, grade, term, year, week_number)
);
CREATE INDEX IF NOT EXISTS schemes_of_work_org_idx ON schemes_of_work (organization_id);
CREATE INDEX IF NOT EXISTS schemes_of_work_teacher_idx ON schemes_of_work (teacher_id);
CREATE INDEX IF NOT EXISTS schemes_of_work_org_grade_term_idx ON schemes_of_work (organization_id, grade, term);

-- ---------- Daily lesson plans ----------
CREATE TABLE IF NOT EXISTS lesson_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  scheme_of_work_id uuid REFERENCES schemes_of_work (id) ON DELETE SET NULL,
  teacher_id uuid REFERENCES staff (id) ON DELETE SET NULL,
  learning_area_id uuid REFERENCES learning_areas (id) ON DELETE SET NULL,
  grade text NOT NULL,
  strand text,
  lesson_date date NOT NULL DEFAULT CURRENT_DATE,
  period text,
  topic text NOT NULL,
  objectives text,
  learning_activities text,
  resources text,
  assessment text,
  status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'delivered', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT lesson_plans_unique
    UNIQUE (organization_id, teacher_id, lesson_date, period)
);
CREATE INDEX IF NOT EXISTS lesson_plans_org_idx ON lesson_plans (organization_id);
CREATE INDEX IF NOT EXISTS lesson_plans_org_date_idx ON lesson_plans (organization_id, lesson_date);
CREATE INDEX IF NOT EXISTS lesson_plans_teacher_idx ON lesson_plans (teacher_id);

-- ---------- Senior school pathway scheduling ----------
-- Links a generated timetable to a senior school pathway so that
-- pathway-specific scheduling constraints can be tracked and queried.
CREATE TABLE IF NOT EXISTS timetable_pathway_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  timetable_id text NOT NULL REFERENCES fet_timetables (timetable_id) ON DELETE CASCADE,
  pathway_code text NOT NULL CHECK (pathway_code IN ('STEM', 'ARTS', 'SOCIAL_SCIENCES')),
  assigned_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT timetable_pathway_assignments_unique
    UNIQUE (organization_id, timetable_id, pathway_code)
);
CREATE INDEX IF NOT EXISTS timetable_pathway_assignments_org_idx
  ON timetable_pathway_assignments (organization_id);
CREATE INDEX IF NOT EXISTS timetable_pathway_assignments_timetable_idx
  ON timetable_pathway_assignments (timetable_id);
