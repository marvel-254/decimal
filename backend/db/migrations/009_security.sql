-- Decimal migration 009: Attendance & Campus Security (Module 5)
-- Adds visitor management and campus security monitoring tables.
-- All tables are tenant-scoped via organization_id.

-- ---------- Visitor management ----------
CREATE TYPE visitor_status AS ENUM ('PENDING', 'APPROVED', 'CHECKED_IN', 'CHECKED_OUT', 'REJECTED');

CREATE TABLE IF NOT EXISTS visitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text,
  email text,
  id_number text,
  purpose text,
  host_id uuid REFERENCES staff (id) ON DELETE SET NULL,
  host_name text,
  status visitor_status NOT NULL DEFAULT 'PENDING',
  check_in_at timestamptz,
  check_out_at timestamptz,
  approved_by uuid REFERENCES users (id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS visitors_organization_idx ON visitors (organization_id);
CREATE INDEX IF NOT EXISTS visitors_status_idx ON visitors (organization_id, status);
CREATE INDEX IF NOT EXISTS visitors_host_idx ON visitors (host_id);

-- ---------- Campus security monitoring ----------
CREATE TYPE security_incident_severity AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE security_incident_status AS ENUM ('OPEN', 'INVESTIGATING', 'RESOLVED', 'CLOSED');

CREATE TABLE IF NOT EXISTS security_incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  location text,
  severity security_incident_severity NOT NULL DEFAULT 'MEDIUM',
  status security_incident_status NOT NULL DEFAULT 'OPEN',
  reported_by uuid REFERENCES staff (id) ON DELETE SET NULL,
  assigned_to uuid REFERENCES staff (id) ON DELETE SET NULL,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS security_incidents_organization_idx ON security_incidents (organization_id);
CREATE INDEX IF NOT EXISTS security_incidents_status_idx ON security_incidents (organization_id, status);
CREATE INDEX IF NOT EXISTS security_incidents_severity_idx ON security_incidents (organization_id, severity);

-- ---------- Gate biometric access logs ----------
CREATE TYPE biometric_event_type AS ENUM ('ENTRY', 'EXIT', 'DENIED');

CREATE TABLE IF NOT EXISTS biometric_access_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  person_type text NOT NULL CHECK (person_type IN ('STUDENT', 'STAFF', 'VISITOR')),
  person_id text NOT NULL,
  person_name text,
  event_type biometric_event_type NOT NULL DEFAULT 'ENTRY',
  gate_name text,
  verified boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS biometric_access_logs_org_idx ON biometric_access_logs (organization_id);
CREATE INDEX IF NOT EXISTS biometric_access_logs_org_created_idx ON biometric_access_logs (organization_id, created_at DESC);
