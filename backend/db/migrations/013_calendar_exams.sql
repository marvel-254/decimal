-- Decimal migration 013: Academic calendar/terms & exams lifecycle
-- Adds the term/calendar source of truth plus exam sessions, registrations, papers,
-- invigilation, results, issue/return logs, and weak-point support.
--
-- Tenant-scoped and idempotent. Applied in filename order (013 is unique).
-- Depends on: classes, departments, staff, students, assessments, cbe_term_results (006).

-- ============================================================================
-- 1. Academic terms & calendar events
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE calendar_event_type AS ENUM ('PUBLIC_HOLIDAY', 'IN_SCHOOL', 'EXAM_WEEK', 'SPORTS', 'CLOSED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS academic_terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,              -- e.g. "Term 1 2027"
  academic_year integer NOT NULL,
  term_number integer,             -- 1..3 for Kenyan terms (nullable for custom)
  start_date date NOT NULL,
  end_date date NOT NULL,
  exam_start_date date,
  exam_end_date date,
  is_current boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT academic_terms_dates_valid CHECK (end_date >= start_date),
  CONSTRAINT academic_terms_org_name_unique UNIQUE (organization_id, name)
);
CREATE INDEX IF NOT EXISTS academic_terms_org_idx ON academic_terms (organization_id);
CREATE UNIQUE INDEX IF NOT EXISTS academic_terms_one_current
  ON academic_terms (organization_id) WHERE is_current = true;

CREATE TABLE IF NOT EXISTS calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  term_id uuid REFERENCES academic_terms (id) ON DELETE CASCADE,
  title text NOT NULL,
  type calendar_event_type NOT NULL DEFAULT 'IN_SCHOOL',
  start_date date NOT NULL,
  end_date date NOT NULL,
  all_day boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT calendar_events_dates_valid CHECK (end_date >= start_date)
);
CREATE INDEX IF NOT EXISTS calendar_events_org_date_idx
  ON calendar_events (organization_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS calendar_events_term_idx ON calendar_events (term_id);

-- Class-to-term mapping (class teacher of record per term), if not already modeled elsewhere.
CREATE TABLE IF NOT EXISTS class_terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  class_id uuid NOT NULL REFERENCES classes (id) ON DELETE CASCADE,
  term_id uuid NOT NULL REFERENCES academic_terms (id) ON DELETE CASCADE,
  class_teacher_staff_id uuid REFERENCES staff (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT class_terms_unique UNIQUE (class_id, term_id)
);
CREATE INDEX IF NOT EXISTS class_terms_org_idx ON class_terms (organization_id);
CREATE INDEX IF NOT EXISTS class_terms_class_idx ON class_terms (class_id);

-- ============================================================================
-- 2. Exams: sessions, registrations, papers, invigilation
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE exam_session_status AS ENUM ('DRAFT', 'OPEN', 'CLOSED', 'MARKED', 'PUBLISHED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE exam_registration_status AS ENUM ('REGISTERED', 'ABSENT', 'INVALID');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE exam_result_status AS ENUM ('ENTERED', 'APPROVED', 'PUBLISHED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS exam_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  term_id uuid REFERENCES academic_terms (id) ON DELETE SET NULL,
  title text NOT NULL,
  subject_name text NOT NULL,
  class_id uuid REFERENCES classes (id) ON DELETE SET NULL,
  grade text,
  exam_date date NOT NULL,
  start_time time,
  end_time time,
  room_id uuid,                     -- optional; no rooms table yet in 013
  status exam_session_status NOT NULL DEFAULT 'DRAFT',
  total_marks numeric(8, 2) NOT NULL DEFAULT 100,
  duration_minutes integer,
  security_level text,              -- e.g. STANDARD, CONFIDENTIAL
  paper_file_url text,
  published_at timestamptz,
  created_by uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS exam_sessions_org_date_idx ON exam_sessions (organization_id, exam_date);
CREATE INDEX IF NOT EXISTS exam_sessions_term_idx ON exam_sessions (term_id);

CREATE TABLE IF NOT EXISTS exam_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  exam_session_id uuid NOT NULL REFERENCES exam_sessions (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  status exam_registration_status NOT NULL DEFAULT 'REGISTERED',
  registered_at timestamptz NOT NULL DEFAULT now(),
  checked_in_at timestamptz,
  CONSTRAINT exam_registrations_unique UNIQUE (exam_session_id, student_id)
);
CREATE INDEX IF NOT EXISTS exam_registrations_session_idx ON exam_registrations (exam_session_id);
CREATE INDEX IF NOT EXISTS exam_registrations_student_idx ON exam_registrations (student_id);

CREATE TABLE IF NOT EXISTS exam_papers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  exam_session_id uuid NOT NULL REFERENCES exam_sessions (id) ON DELETE CASCADE,
  name text NOT NULL,
  total_marks numeric(8, 2) NOT NULL DEFAULT 100,
  duration_minutes integer,
  file_url text,
  security_level text,
  issued_at timestamptz,
  returned_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS exam_papers_session_idx ON exam_papers (exam_session_id);

CREATE TABLE IF NOT EXISTS invigilation_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  exam_session_id uuid NOT NULL REFERENCES exam_sessions (id) ON DELETE CASCADE,
  staff_id uuid NOT NULL REFERENCES staff (id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'ASSISTANT', -- HEAD | ASSISTANT
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT invigilation_unique UNIQUE (exam_session_id, staff_id)
);
CREATE INDEX IF NOT EXISTS invigilation_session_idx ON invigilation_assignments (exam_session_id);

-- Paper issue/return log for exam security.
CREATE TABLE IF NOT EXISTS exam_issue_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  exam_paper_id uuid NOT NULL REFERENCES exam_papers (id) ON DELETE CASCADE,
  action text NOT NULL,            -- ISSUE | RETURN | COUNT_IN | COUNT_OUT
  issued_to text,
  quantity integer NOT NULL DEFAULT 1,
  logged_by uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS exam_issue_logs_paper_idx ON exam_issue_logs (exam_paper_id);

-- ============================================================================
-- 3. Exam results (reuse/extend cbe_term_results where present)
-- ============================================================================

CREATE TABLE IF NOT EXISTS exam_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  exam_session_id uuid NOT NULL REFERENCES exam_sessions (id) ON DELETE CASCADE,
  exam_registration_id uuid REFERENCES exam_registrations (id) ON DELETE SET NULL,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  marks numeric(8, 2),
  grade text,
  comments text,
  status exam_result_status NOT NULL DEFAULT 'ENTERED',
  entered_by uuid REFERENCES users (id) ON DELETE SET NULL,
  approved_by uuid REFERENCES users (id) ON DELETE SET NULL,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT exam_results_unique UNIQUE (exam_session_id, student_id)
  -- marks range is validated against exam_sessions.total_marks in the service layer
  -- (a table CHECK cannot reference another table); marks NULL = not yet entered
);
CREATE INDEX IF NOT EXISTS exam_results_session_idx ON exam_results (exam_session_id);
CREATE INDEX IF NOT EXISTS exam_results_student_idx ON exam_results (student_id);
CREATE INDEX IF NOT EXISTS exam_results_status_idx ON exam_results (organization_id, status);

-- ============================================================================
-- 4. Optional: view for weak-point summaries (rule-based; AI plug-in later)
-- ============================================================================

CREATE INDEX IF NOT EXISTS exam_results_student_marks_idx
  ON exam_results (student_id, marks);