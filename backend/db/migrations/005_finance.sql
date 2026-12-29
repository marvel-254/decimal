-- Decimal migration 005: Fees & finance
-- Flexible fee structures, per-student charges, invoices, M-Pesa Daraja
-- events, and reconciliation columns.

-- Fee structure (a named, reusable fee rule for a school/grade).
CREATE TABLE IF NOT EXISTS fee_structures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  grade text NOT NULL,
  term text NOT NULL,
  amount numeric(12, 2) NOT NULL CHECK (amount >= 0),
  currency text NOT NULL DEFAULT 'KES',
  active boolean NOT NULL DEFAULT true,
  comments text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fee_structures_org_grade_term_unique UNIQUE (organization_id, grade, term, name)
);
CREATE INDEX IF NOT EXISTS fee_structures_org_idx ON fee_structures (organization_id);
CREATE INDEX IF NOT EXISTS fee_structures_grade_idx ON fee_structures (organization_id, grade);

-- Invoice: a charge for a specific student against a fee structure.
CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  student_name text,
  fee_structure_id uuid REFERENCES fee_structures (id) ON DELETE SET NULL,
  grade text,
  term text,
  amount numeric(12, 2) NOT NULL CHECK (amount >= 0),
  status payment_status NOT NULL DEFAULT 'PENDING',
  reference text,
  due_date date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS invoices_org_idx ON invoices (organization_id);
CREATE INDEX IF NOT EXISTS invoices_student_idx ON invoices (student_id);
CREATE INDEX IF NOT EXISTS invoices_status_idx ON invoices (organization_id, status);
CREATE UNIQUE INDEX IF NOT EXISTS invoices_reference_unique
  ON invoices (reference) WHERE reference IS NOT NULL;

-- Daraja STK push / callback events (idempotent by transaction id / payload).
CREATE TABLE IF NOT EXISTS payment_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations (id) ON DELETE CASCADE,
  source text NOT NULL DEFAULT 'Daraja',
  transaction_id text,
  event_type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS payment_webhook_events_txn_idx ON payment_webhook_events (transaction_id);
CREATE UNIQUE INDEX IF NOT EXISTS payment_webhook_events_unique
  ON payment_webhook_events (source, event_type, transaction_id)
  WHERE transaction_id IS NOT NULL;

-- Enrich payment_transactions with reconciliation and Daraja fields.
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS invoice_id uuid REFERENCES invoices (id) ON DELETE SET NULL;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'KES';
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS pesa_shortcode text;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS merchant_request_id text;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS checkout_request_id text;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS paid_at timestamptz;
ALTER TABLE payment_transactions ADD COLUMN IF NOT EXISTS raw_payload jsonb;
CREATE INDEX IF NOT EXISTS payment_transactions_checkout_idx ON payment_transactions (checkout_request_id);
