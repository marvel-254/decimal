-- Decimal migration 006: CBE Curriculum & Pathway Setup
-- Defines the 2-6-3-3-3 curriculum structure (levels -> learning areas -> strands)
-- and senior school pathways (STEM / Arts / Social Sciences).
-- All new tables are tenant-scoped via organization_id.

-- ---------- Curriculum levels ----------
-- 2-6-3-3-3:
--   Pre-Primary: PP1, PP2
--   Lower Primary: Grades 1-3
--   Upper Primary: Grades 4-6
--   Junior Secondary: Grades 7-9
--   Senior Secondary: Grades 10-12 (pathways: STEM, Arts, Social Sciences)
--   Tertiary / TVET: post-secondary (optional tier)
CREATE TABLE IF NOT EXISTS curriculum_levels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  code text NOT NULL, -- e.g. 'PP1', 'G1', 'G7', 'G10', 'T1'
  name text NOT NULL, -- e.g. 'Pre-Primary 1', 'Grade 7', 'Senior Secondary'
  tier text NOT NULL CHECK (tier IN ('pre_primary', 'lower_primary', 'upper_primary', 'junior_secondary', 'senior_secondary', 'tertiary')),
  grade_start integer NOT NULL,
  grade_end integer NOT NULL CHECK (grade_end >= grade_start),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT curriculum_levels_org_code_unique UNIQUE (organization_id, code)
);
CREATE INDEX IF NOT EXISTS curriculum_levels_organization_idx ON curriculum_levels (organization_id);
CREATE INDEX IF NOT EXISTS curriculum_levels_org_tier_idx ON curriculum_levels (organization_id, tier);

-- ---------- Learning areas extensions ----------
-- learning_areas already exists (migration 003) with grade + strand.
-- Add curriculum_level reference + a subject-type classifier so learning areas
-- can be mapped to their CBE level and strand group.
ALTER TABLE learning_areas ADD COLUMN IF NOT EXISTS curriculum_level_id uuid REFERENCES curriculum_levels (id) ON DELETE SET NULL;
ALTER TABLE learning_areas ADD COLUMN IF NOT EXISTS subject_type text;
CREATE INDEX IF NOT EXISTS learning_areas_curriculum_level_idx ON learning_areas (curriculum_level_id);
CREATE INDEX IF NOT EXISTS learning_areas_org_grade_strand_idx ON learning_areas (organization_id, grade, strand);

-- ---------- Senior school pathways ----------
-- Tracks which pathway each senior-secondary learner is on (STEM / Arts / Social Sciences)
-- plus the learning areas required for that pathway.
CREATE TABLE IF NOT EXISTS curriculum_pathways (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  code text NOT NULL CHECK (code IN ('STEM', 'ARTS', 'SOCIAL_SCIENCES')),
  name text NOT NULL,
  description text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT curriculum_pathways_org_code_unique UNIQUE (organization_id, code)
);
CREATE INDEX IF NOT EXISTS curriculum_pathways_organization_idx ON curriculum_pathways (organization_id);

-- ---------- Pathway learning areas ----------
-- Defines which learning areas belong to which pathway at which level.
CREATE TABLE IF NOT EXISTS pathway_learning_areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  pathway_id uuid NOT NULL REFERENCES curriculum_pathways (id) ON DELETE CASCADE,
  curriculum_level_id uuid NOT NULL REFERENCES curriculum_levels (id) ON DELETE CASCADE,
  learning_area_id uuid NOT NULL REFERENCES learning_areas (id) ON DELETE CASCADE,
  is_compulsory boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pathway_learning_areas_unique
    UNIQUE (organization_id, pathway_id, curriculum_level_id, learning_area_id)
);
CREATE INDEX IF NOT EXISTS pathway_learning_areas_org_idx ON pathway_learning_areas (organization_id);
CREATE INDEX IF NOT EXISTS pathway_learning_areas_pathway_idx ON pathway_learning_areas (pathway_id);

-- ---------- Dual-curriculum tracking ----------
-- Students already carry a `pathway` text column (migration 002). This table
-- records the student's curriculum mode (8-4-4 vs CBE) and their assigned
-- senior-school pathway for dual-curriculum tracking.
CREATE TABLE IF NOT EXISTS student_curriculum_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  curriculum_mode text NOT NULL CHECK (curriculum_mode IN ('8-4-4', 'CBE', 'DUAL')) DEFAULT 'CBE',
  pathway_code text CHECK (pathway_code IN ('STEM', 'ARTS', 'SOCIAL_SCIENCES')),
  assigned_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT student_curriculum_tracking_student_unique UNIQUE (student_id)
);
CREATE INDEX IF NOT EXISTS student_curriculum_tracking_org_idx ON student_curriculum_tracking (organization_id);
CREATE INDEX IF NOT EXISTS student_curriculum_tracking_student_idx ON student_curriculum_tracking (student_id);
