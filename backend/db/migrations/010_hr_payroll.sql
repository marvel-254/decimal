-- Decimal migration 010: HR & Payroll (Module 7)
-- TSC records, TPAD compliance, Kenyan statutory payroll, salary slips.
-- All tables tenant-scoped by organization_id. Idempotent IF NOT EXISTS.

-- ---------- TSC (Teachers Service Commission) records ----------
CREATE TABLE IF NOT EXISTS tsc_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  staff_id uuid NOT NULL REFERENCES staff (id) ON DELETE CASCADE,
  tsc_number text NOT NULL,
  registration_date date,
  employment_status text,
  teacher_category text,
  workload_level text,
  station text,
  county text,
  sub_county text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT tsc_records_staff_unique UNIQUE (staff_id)
);
CREATE INDEX IF NOT EXISTS tsc_records_organization_idx ON tsc_records (organization_id);
CREATE INDEX IF NOT EXISTS tsc_records_staff_idx ON tsc_records (staff_id);
CREATE UNIQUE INDEX IF NOT EXISTS tsc_records_tsc_unique ON tsc_records (tsc_number) WHERE tsc_number IS NOT NULL;

-- ---------- TPAD (Teacher Performance Appraisal & Development) ----------
CREATE TYPE tpad_rating AS ENUM ('EXCEEDS', 'MEETS', 'BELOW', 'UNSATISFACTORY');

CREATE TABLE IF NOT EXISTS tpad_appraisals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  staff_id uuid NOT NULL REFERENCES staff (id) ON DELETE CASCADE,
  appraisal_period text NOT NULL, -- e.g. "2025-T1", "2025-ANNUAL"
  lesson_delivery_rating tpad_rating,
  learner_outcomes_rating tpad_rating,
  professional_development_rating tpad_rating,
  overall_rating tpad_rating,
  comments text,
  appraised_by uuid REFERENCES staff (id) ON DELETE SET NULL,
  submitted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT tpad_appraisals_staff_period_unique UNIQUE (staff_id, appraisal_period)
);
CREATE INDEX IF NOT EXISTS tpad_appraisals_organization_idx ON tpad_appraisals (organization_id);
CREATE INDEX IF NOT EXISTS tpad_appraisals_staff_idx ON tpad_appraisals (staff_id);

-- ---------- Kenyan statutory payroll components ----------
CREATE TABLE IF NOT EXISTS payroll_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  pay_period text NOT NULL, -- e.g. "2025-01", "2025-02"
  salary_month date NOT NULL,
  status text NOT NULL DEFAULT 'DRAFT', -- DRAFT, COMPUTED, PAID, LOCKED
  gross_total numeric(14, 2) NOT NULL DEFAULT 0,
  net_total numeric(14, 2) NOT NULL DEFAULT 0,
  created_by uuid REFERENCES staff (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT payroll_runs_org_period_unique UNIQUE (organization_id, pay_period)
);
CREATE INDEX IF NOT EXISTS payroll_runs_organization_idx ON payroll_runs (organization_id);
CREATE INDEX IF NOT EXISTS payroll_runs_period_idx ON payroll_runs (organization_id, pay_period);

CREATE TABLE IF NOT EXISTS payroll_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payroll_run_id uuid NOT NULL REFERENCES payroll_runs (id) ON DELETE CASCADE,
  staff_id uuid NOT NULL REFERENCES staff (id) ON DELETE CASCADE,
  basic_salary numeric(14, 2) NOT NULL DEFAULT 0,
  house_allowance numeric(14, 2) NOT NULL DEFAULT 0,
  commuter_allowance numeric(14, 2) NOT NULL DEFAULT 0,
  leave_allowance numeric(14, 2) NOT NULL DEFAULT 0,
  gross_pay numeric(14, 2) NOT NULL DEFAULT 0,
  -- Statutory deductions (Kenya)
  paye numeric(14, 2) NOT NULL DEFAULT 0,
  nssf numeric(14, 2) NOT NULL DEFAULT 0,
  shif numeric(14, 2) NOT NULL DEFAULT 0,
  housing_levy numeric(14, 2) NOT NULL DEFAULT 0,
  total_deductions numeric(14, 2) NOT NULL DEFAULT 0,
  net_pay numeric(14, 2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT payroll_lines_run_staff_unique UNIQUE (payroll_run_id, staff_id)
);
CREATE INDEX IF NOT EXISTS payroll_lines_run_idx ON payroll_lines (payroll_run_id);
CREATE INDEX IF NOT EXISTS payroll_lines_staff_idx ON payroll_lines (staff_id);

-- ---------- Statutory remittance reports ----------
CREATE TYPE remittance_status AS ENUM ('PENDING', 'PAID', 'OVERDUE');

CREATE TABLE IF NOT EXISTS statutory_remittances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  authority text NOT NULL, -- e.g. 'KRA' (PAYE), 'NSSF', 'SHIF', 'Housing Levy Fund'
  period text NOT NULL, -- e.g. "2025-01"
  amount_due numeric(14, 2) NOT NULL DEFAULT 0,
  amount_paid numeric(14, 2) NOT NULL DEFAULT 0,
  status remittance_status NOT NULL DEFAULT 'PENDING',
  due_date date,
  paid_date date,
  reference text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT statutory_remittances_org_auth_period_unique UNIQUE (organization_id, authority, period)
);
CREATE INDEX IF NOT EXISTS statutory_remittances_organization_idx ON statutory_remittances (organization_id);
CREATE INDEX IF NOT EXISTS statutory_remittances_status_idx ON statutory_remittances (organization_id, status);

-- ---------- Salary slips ----------
CREATE TABLE IF NOT EXISTS salary_slips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  staff_id uuid NOT NULL REFERENCES staff (id) ON DELETE CASCADE,
  payroll_run_id uuid REFERENCES payroll_runs (id) ON DELETE SET NULL,
  pay_period text NOT NULL,
  slip_number text NOT NULL,
  gross_pay numeric(14, 2) NOT NULL DEFAULT 0,
  total_deductions numeric(14, 2) NOT NULL DEFAULT 0,
  net_pay numeric(14, 2) NOT NULL DEFAULT 0,
  generated_at timestamptz NOT NULL DEFAULT now(),
  pdf_url text,
  CONSTRAINT salary_slips_staff_period_unique UNIQUE (staff_id, pay_period)
);
CREATE INDEX IF NOT EXISTS salary_slips_organization_idx ON salary_slips (organization_id);
CREATE INDEX IF NOT EXISTS salary_slips_staff_idx ON salary_slips (staff_id);
