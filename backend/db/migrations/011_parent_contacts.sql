-- Decimal migration 011: Parent Communication (Module 8)
-- Parent/guardian contact records for SMS/WhatsApp gateway targeting.
-- Idempotent IF NOT EXISTS.

CREATE TABLE IF NOT EXISTS parent_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  guardian_name text,
  guardian_phone text,
  guardian_email text,
  language text NOT NULL DEFAULT 'en', -- 'en' | 'sw'
  sms_opt_in boolean NOT NULL DEFAULT false,
  whatsapp_opt_in boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT parent_contacts_student_unique UNIQUE (student_id)
);
CREATE INDEX IF NOT EXISTS parent_contacts_organization_idx ON parent_contacts (organization_id);
CREATE INDEX IF NOT EXISTS parent_contacts_student_idx ON parent_contacts (student_id);
CREATE INDEX IF NOT EXISTS parent_contacts_sms_opt_in_idx ON parent_contacts (organization_id, sms_opt_in);
CREATE INDEX IF NOT EXISTS parent_contacts_whatsapp_opt_in_idx ON parent_contacts (organization_id, whatsapp_opt_in);
