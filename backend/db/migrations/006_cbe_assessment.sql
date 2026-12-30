-- Decimal migration 006: CBE Assessment & Portfolio Engine (Module 2)
--
-- Adds rubric-based grading (EE/ME/AE/BE), continuous strand-based mastery
-- tracking, weighted term results, digital portfolios, and CBE report cards.
-- All tables are tenant-scoped via organization_id.

-- ---------- Rubric level enum (CBE 4-level scale) ----------
DO $$ BEGIN
  CREATE TYPE cbe_rubric_level AS ENUM ('EE', 'ME', 'AE', 'BE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------- Rubric templates ----------
-- A rubric defines the criteria and level descriptors for assessing a
-- learning area / strand. Each criterion has a descriptor for EE, ME, AE, BE.
CREATE TABLE IF NOT EXISTS cbe_rubrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  learning_area_id uuid REFERENCES learning_areas (id) ON DELETE SET NULL,
  strand text,
  grade text,
  description text,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT cbe_rubrics_org_name_unique UNIQUE (organization_id, name)
);
CREATE INDEX IF NOT EXISTS cbe_rubrics_org_idx ON cbe_rubrics (organization_id);
CREATE INDEX IF NOT EXISTS cbe_rubrics_area_idx ON cbe_rubrics (learning_area_id);

-- ---------- Rubric criteria ----------
-- Individual criteria within a rubric, each weighted and described per level.
CREATE TABLE IF NOT EXISTS cbe_rubric_criteria (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rubric_id uuid NOT NULL REFERENCES cbe_rubrics (id) ON DELETE CASCADE,
  criterion text NOT NULL,
  weight numeric(5,2) NOT NULL DEFAULT 1.00 CHECK (weight >= 0),
  description_ee text,
  description_me text,
  description_ae text,
  description_be text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS cbe_rubric_criteria_rubric_idx ON cbe_rubric_criteria (rubric_id);

-- ---------- Rubric-based assessment scores ----------
-- Links an assessment to a rubric criterion and records the EE/ME/AE/BE level.
-- The existing `assessments` table (migration 003) holds the raw score/mastery;
-- this table captures the rubric dimension required by CBE.
CREATE TABLE IF NOT EXISTS cbe_assessment_rubric_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  assessment_id uuid REFERENCES assessments (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  rubric_id uuid REFERENCES cbe_rubrics (id) ON DELETE SET NULL,
  criterion_id uuid REFERENCES cbe_rubric_criteria (id) ON DELETE SET NULL,
  level cbe_rubric_level NOT NULL,
  points_earned numeric(6,2) NOT NULL DEFAULT 0,
  points_possible numeric(6,2) NOT NULL DEFAULT 0,
  assessed_by uuid REFERENCES users (id) ON DELETE SET NULL,
  assessed_at timestamptz NOT NULL DEFAULT now(),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT cbe_assessment_rubric_scores_unique
    UNIQUE (organization_id, assessment_id, criterion_id)
);
CREATE INDEX IF NOT EXISTS cbe_assessment_rubric_scores_org_idx ON cbe_assessment_rubric_scores (organization_id);
CREATE INDEX IF NOT EXISTS cbe_assessment_rubric_scores_student_idx ON cbe_assessment_rubric_scores (student_id);
CREATE INDEX IF NOT EXISTS cbe_assessment_rubric_scores_assessment_idx ON cbe_assessment_rubric_scores (assessment_id);

-- ---------- Continuous strand-based mastery tracking ----------
-- Aggregated mastery per student per strand, updated continuously as
-- assessments are recorded. Drives the CBE mastery dashboard.
CREATE TABLE IF NOT EXISTS cbe_strand_mastery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  learning_area_id uuid REFERENCES learning_areas (id) ON DELETE SET NULL,
  strand text NOT NULL,
  grade text,
  mastery_score numeric(5,2) NOT NULL DEFAULT 0 CHECK (mastery_score >= 0 AND mastery_score <= 100),
  level cbe_rubric_level,
  assessment_count integer NOT NULL DEFAULT 0,
  last_assessed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT cbe_strand_mastery_unique
    UNIQUE (organization_id, student_id, strand, grade)
);
CREATE INDEX IF NOT EXISTS cbe_strand_mastery_org_idx ON cbe_strand_mastery (organization_id);
CREATE INDEX IF NOT EXISTS cbe_strand_mastery_student_idx ON cbe_strand_mastery (student_id);
CREATE INDEX IF NOT EXISTS cbe_strand_mastery_strand_idx ON cbe_strand_mastery (strand, grade);

-- ---------- Weighted term results ----------
-- Computed term-level results per student per learning area, with weighting
-- applied across assessment categories (e.g. CA, project, end-of-term).
CREATE TABLE IF NOT EXISTS cbe_term_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  learning_area_id uuid REFERENCES learning_areas (id) ON DELETE SET NULL,
  grade text NOT NULL,
  term text NOT NULL,
  strand text,
  weighted_score numeric(6,2) NOT NULL DEFAULT 0,
  level cbe_rubric_level,
  max_score numeric(6,2) NOT NULL DEFAULT 100,
  assessment_count integer NOT NULL DEFAULT 0,
  computed_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT cbe_term_results_unique
    UNIQUE (organization_id, student_id, learning_area_id, term, grade)
);
CREATE INDEX IF NOT EXISTS cbe_term_results_org_idx ON cbe_term_results (organization_id);
CREATE INDEX IF NOT EXISTS cbe_term_results_student_idx ON cbe_term_results (student_id);
CREATE INDEX IF NOT EXISTS cbe_term_results_grade_term_idx ON cbe_term_results (grade, term);

-- ---------- Digital portfolios ----------
-- Portfolio entries per learner, collecting evidence of competency across
-- strands and terms. Each entry can reference files, reflections, and
-- associated assessments.
CREATE TABLE IF NOT EXISTS cbe_portfolio_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  learning_area_id uuid REFERENCES learning_areas (id) ON DELETE SET NULL,
  strand text,
  grade text,
  term text,
  evidence_type text, -- e.g. 'written', 'project', 'observation', 'photo', 'video'
  evidence_url text,
  reflection text,
  rubric_level cbe_rubric_level,
  assessed_by uuid REFERENCES users (id) ON DELETE SET NULL,
  assessed_at timestamptz,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS cbe_portfolio_entries_org_idx ON cbe_portfolio_entries (organization_id);
CREATE INDEX IF NOT EXISTS cbe_portfolio_entries_student_idx ON cbe_portfolio_entries (student_id);
CREATE INDEX IF NOT EXISTS cbe_portfolio_entries_strand_idx ON cbe_portfolio_entries (strand, grade);

-- ---------- CBE report cards ----------
-- Generated report card snapshots per student per term, storing the computed
-- results and comments as a JSON payload for render/export.
CREATE TABLE IF NOT EXISTS cbe_report_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  grade text NOT NULL,
  term text NOT NULL,
  status text NOT NULL DEFAULT 'draft', -- draft | published | archived
  report_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  generated_by uuid REFERENCES users (id) ON DELETE SET NULL,
  generated_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  CONSTRAINT cbe_report_cards_unique
    UNIQUE (organization_id, student_id, grade, term)
);
CREATE INDEX IF NOT EXISTS cbe_report_cards_org_idx ON cbe_report_cards (organization_id);
CREATE INDEX IF NOT EXISTS cbe_report_cards_student_idx ON cbe_report_cards (student_id);
CREATE INDEX IF NOT EXISTS cbe_report_cards_grade_term_idx ON cbe_report_cards (grade, term);

-- ---------- Add rubric_level to existing assessments table ----------
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS rubric_level cbe_rubric_level;
