-- Decimal migration 012: Identity, scope, attendance, welfare, non-staff, alerts & insights
-- Expands the model for: multi-department staff assignments, fine-grained permissions,
-- staff + student attendance with checkouts/leave-outs, non-staff (support/contractors),
-- school-wide alerts/incidents, and the rule-based AI job/insight pipeline.
--
-- Tenant-scoped (organization_id) and idempotent (IF NOT EXISTS / ADD COLUMN IF NOT EXISTS),
-- matching the existing migration style. Applied in filename order by backend/db/migrate.ts.
--
-- NOTE: several existing numbers are duplicated (006/007/008/009) and the runner sorts by
-- full filename. These use unique 012/013 prefixes so ordering is unambiguous.

-- ============================================================================
-- 1. Staff department membership & assignments (multi-department teachers)
-- ============================================================================

CREATE TABLE IF NOT EXISTS staff_departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  staff_id uuid NOT NULL REFERENCES staff (id) ON DELETE CASCADE,
  department_id uuid NOT NULL REFERENCES departments (id) ON DELETE CASCADE,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT staff_departments_unique UNIQUE (staff_id, department_id)
);
CREATE INDEX IF NOT EXISTS staff_departments_org_idx ON staff_departments (organization_id);
CREATE INDEX IF NOT EXISTS staff_departments_staff_idx ON staff_departments (staff_id);
CREATE INDEX IF NOT EXISTS staff_departments_dept_idx ON staff_departments (department_id);

-- At most one primary department per staff member (partial unique index).
CREATE UNIQUE INDEX IF NOT EXISTS staff_departments_one_primary
  ON staff_departments (staff_id) WHERE is_primary = true;

-- Assignment types (class teacher, subject teacher, on duty, heads).
DO $$ BEGIN
  CREATE TYPE staff_assignment_type AS ENUM (
    'class_teacher',
    'subject_teacher',
    'teacher_on_duty',
    'head_teacher',
    'department_head'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS staff_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  staff_id uuid NOT NULL REFERENCES staff (id) ON DELETE CASCADE,
  assignment_type staff_assignment_type NOT NULL,
  class_id uuid REFERENCES classes (id) ON DELETE CASCADE,
  subject_name text,
  term text,              -- e.g. "2027-T1" (free-form until academic_terms exists in 013)
  year integer,
  is_primary boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active', -- active | inactive
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT staff_assignments_class_or_subject CHECK (class_id IS NOT NULL OR subject_name IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS staff_assignments_org_idx ON staff_assignments (organization_id);
CREATE INDEX IF NOT EXISTS staff_assignments_staff_idx ON staff_assignments (staff_id);
CREATE INDEX IF NOT EXISTS staff_assignments_class_idx ON staff_assignments (class_id);

-- Fine-grained permissions per role (coarse gate remains memberships.role).
DO $$ BEGIN
  CREATE TYPE permission_scope AS ENUM ('organization', 'department', 'class', 'own');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations (id) ON DELETE CASCADE, -- NULL = system permission
  code text NOT NULL,            -- e.g. 'attendance:mark', 'finance:read', 'exams:publish'
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT permissions_org_code_unique UNIQUE (organization_id, code)
);

CREATE TABLE IF NOT EXISTS role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL,            -- matches member_role values
  permission_code text NOT NULL,
  scope permission_scope NOT NULL DEFAULT 'organization',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT role_permissions_unique UNIQUE (role, permission_code, scope)
);
CREATE INDEX IF NOT EXISTS role_permissions_role_idx ON role_permissions (role);

-- ============================================================================
-- 2. Staff attendance (self check-in + office/duty clearance)
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE staff_attendance_status AS ENUM ('PRESENT', 'ABSENT', 'LATE', 'LEAVE', 'HALF_DAY');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE attendance_clearance_status AS ENUM ('PENDING', 'CLEARED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS staff_attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  staff_id uuid NOT NULL REFERENCES staff (id) ON DELETE CASCADE,
  shift_date date NOT NULL DEFAULT CURRENT_DATE,
  shift text NOT NULL DEFAULT 'MORNING', -- MORNING | AFTERNOON | FULL_DAY
  status staff_attendance_status NOT NULL DEFAULT 'PRESENT',
  check_in_at timestamptz,
  check_out_at timestamptz,
  mark_source text NOT NULL DEFAULT 'SELF', -- SELF | OFFICE | CLASS_TEACHER | SYSTEM
  marked_by uuid REFERENCES users (id) ON DELETE SET NULL,
  clearance_status attendance_clearance_status NOT NULL DEFAULT 'PENDING',
  cleared_by uuid REFERENCES staff (id) ON DELETE SET NULL,
  cleared_at timestamptz,
  location text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT staff_attendance_unique
    UNIQUE (organization_id, staff_id, shift_date, shift)
);
CREATE INDEX IF NOT EXISTS staff_attendance_org_date_idx
  ON staff_attendance (organization_id, shift_date);
CREATE INDEX IF NOT EXISTS staff_attendance_staff_idx ON staff_attendance (staff_id);
CREATE INDEX IF NOT EXISTS staff_attendance_clearance_idx
  ON staff_attendance (organization_id, clearance_status);

-- ============================================================================
-- 3. Student checkouts / leave-outs (why absent + when back, printable)
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE student_checkout_reason AS ENUM (
    'FAMILY_ESTATE', 'ILLNESS', 'MEDICAL', 'SCHOOL_ACTIVITY',
    'TRADING', 'TRIBAL', 'VOLUNTEERING', 'OTHER'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE student_checkout_status AS ENUM ('REQUESTED', 'APPROVED', 'REJECTED', 'COMPLETED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS student_checkouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  checkout_date date NOT NULL DEFAULT CURRENT_DATE,
  expected_return_date date,
  reason student_checkout_reason NOT NULL,
  reason_other text,
  status student_checkout_status NOT NULL DEFAULT 'REQUESTED',
  requested_by uuid REFERENCES users (id) ON DELETE SET NULL,
  approved_by uuid REFERENCES users (id) ON DELETE SET NULL,
  approved_at timestamptz,
  leave_card_no text,           -- printable leave-out / exit card reference
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS student_checkouts_org_date_idx
  ON student_checkouts (organization_id, checkout_date);
CREATE INDEX IF NOT EXISTS student_checkouts_student_idx ON student_checkouts (student_id);
CREATE INDEX IF NOT EXISTS student_checkouts_status_idx ON student_checkouts (organization_id, status);

-- ============================================================================
-- 4. Non-staff (support staff, contractors, security, cleaners, guests)
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE non_staff_type AS ENUM ('SUPPORT', 'CONTRACTOR', 'SECURITY', 'CLEANER', 'GUEST');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE non_staff_status AS ENUM ('ACTIVE', 'INACTIVE', 'TERMINATED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS non_staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  staff_type non_staff_type NOT NULL DEFAULT 'SUPPORT',
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  id_number text,
  department_id uuid REFERENCES departments (id) ON DELETE SET NULL,
  job_title text,
  contract_start date,
  contract_end date,
  hourly_rate numeric(12, 2),
  monthly_rate numeric(14, 2),
  status non_staff_status NOT NULL DEFAULT 'ACTIVE',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS non_staff_org_idx ON non_staff (organization_id);
CREATE INDEX IF NOT EXISTS non_staff_dept_idx ON non_staff (department_id);

-- Non-staff attendance and leave share the same idea as staff, scoped to non_staff.id.
CREATE TABLE IF NOT EXISTS non_staff_attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  non_staff_id uuid NOT NULL REFERENCES non_staff (id) ON DELETE CASCADE,
  shift_date date NOT NULL DEFAULT CURRENT_DATE,
  shift text NOT NULL DEFAULT 'MORNING',
  status staff_attendance_status NOT NULL DEFAULT 'PRESENT',
  check_in_at timestamptz,
  check_out_at timestamptz,
  mark_source text NOT NULL DEFAULT 'OFFICE',
  marked_by uuid REFERENCES users (id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT non_staff_attendance_unique
    UNIQUE (organization_id, non_staff_id, shift_date, shift)
);
CREATE INDEX IF NOT EXISTS non_staff_attendance_org_date_idx
  ON non_staff_attendance (organization_id, shift_date);

CREATE TABLE IF NOT EXISTS non_staff_leave (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  non_staff_id uuid NOT NULL REFERENCES non_staff (id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'ANNUAL', -- ANNUAL | SICK | UNPAID | OTHER
  start_date date NOT NULL,
  end_date date NOT NULL,
  days integer NOT NULL DEFAULT 0,
  reason text,
  status text NOT NULL DEFAULT 'REQUESTED', -- REQUESTED | APPROVED | REJECTED | CANCELLED
  approved_by uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT non_staff_leave_dates_valid CHECK (end_date >= start_date)
);
CREATE INDEX IF NOT EXISTS non_staff_leave_non_staff_idx ON non_staff_leave (non_staff_id);

-- ============================================================================
-- 5. School-wide alerts & incident broadcast
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE alert_severity_new AS ENUM ('INFO', 'WARNING', 'CRITICAL');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE alert_audience AS ENUM ('ALL', 'DEPARTMENT', 'CLASS', 'STAFF', 'TEACHERS', 'PARENTS', 'STUDENTS');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE alert_channel AS ENUM ('IN_APP', 'SMS', 'WHATSAPP', 'EMAIL', 'PUSH');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  title text NOT NULL,
  body text,
  severity alert_severity_new NOT NULL DEFAULT 'INFO',
  audience alert_audience NOT NULL DEFAULT 'ALL',
  department_id uuid REFERENCES departments (id) ON DELETE SET NULL,
  channels alert_channel[] NOT NULL DEFAULT '{IN_APP}',
  priority integer NOT NULL DEFAULT 0,
  scheduled_at timestamptz,
  sent_at timestamptz,
  acknowledged_by uuid[] NOT NULL DEFAULT '{}',
  created_by uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS alerts_org_created_idx ON alerts (organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS alerts_org_severity_idx ON alerts (organization_id, severity);

CREATE TABLE IF NOT EXISTS alert_deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  alert_id uuid NOT NULL REFERENCES alerts (id) ON DELETE CASCADE,
  channel text NOT NULL,
  recipient_id text,
  recipient_phone text,
  recipient_email text,
  status text NOT NULL DEFAULT 'QUEUED', -- QUEUED | SENT | DELIVERED | FAILED
  provider_ref text,
  error text,
  attempted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS alert_deliveries_alert_idx ON alert_deliveries (alert_id);
CREATE INDEX IF NOT EXISTS alert_deliveries_status_idx ON alert_deliveries (organization_id, status);

-- ============================================================================
-- 6. AI jobs & insights (rule-based now, pluggable provider later)
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE ai_job_status AS ENUM ('PENDING', 'RUNNING', 'DONE', 'FAILED', 'SKIPPED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS ai_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  job_type text NOT NULL,           -- e.g. 'attendance_anomaly', 'workload_balance', 'exam_weak_points'
  provider text NOT NULL DEFAULT 'rule_based',
  status ai_job_status NOT NULL DEFAULT 'PENDING',
  params jsonb NOT NULL DEFAULT '{}'::jsonb,
  result jsonb,
  error text,
  scheduled_at timestamptz,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ai_jobs_org_created_idx ON ai_jobs (organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ai_jobs_status_idx ON ai_jobs (organization_id, status);

CREATE TABLE IF NOT EXISTS ai_insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  job_id uuid REFERENCES ai_jobs (id) ON DELETE SET NULL,
  insight_type text NOT NULL,       -- e.g. 'low_attendance', 'workload_imbalance'
  severity text NOT NULL DEFAULT 'INFO', -- INFO | WARNING | CRITICAL
  entity_type text,
  entity_id uuid,
  title text NOT NULL,
  body text,
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  dismissed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ai_insights_org_idx ON ai_insights (organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS ai_insights_entity_idx ON ai_insights (organization_id, entity_type, entity_id);

-- ============================================================================
-- 7. Audit log (append-only) + data requests (Data Protection Act)
-- ============================================================================

DO $$ BEGIN
  CREATE TYPE audit_action AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'EXPORT', 'LOGIN', 'OTHER');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations (id) ON DELETE CASCADE,
  actor_user_id uuid REFERENCES users (id) ON DELETE SET NULL,
  action audit_action NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  before_data jsonb,
  after_data jsonb,
  ip text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_logs_org_created_idx ON audit_logs (organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS audit_logs_entity_idx ON audit_logs (entity_type, entity_id);

DO $$ BEGIN
  CREATE TYPE data_request_type AS ENUM ('ACCESS', 'DELETE', 'CORRECT');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE data_request_status AS ENUM ('RECEIVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS data_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  subject_type text NOT NULL,       -- STUDENT | STAFF | NON_STAFF
  subject_id uuid NOT NULL,
  type data_request_type NOT NULL,
  status data_request_status NOT NULL DEFAULT 'RECEIVED',
  notes text,
  completed_at timestamptz,
  requested_by uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS data_requests_org_idx ON data_requests (organization_id, status);