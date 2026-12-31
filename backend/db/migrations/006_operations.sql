-- Decimal migration 006: Operations & auxiliary services
-- Boarding, transport routing/tracking, library inventory, asset tracking,
-- maintenance requests. Tenant-scoped, idempotent IF NOT EXISTS.

-- Enum types ------------------------------------------------------------------
CREATE TYPE boarding_status AS ENUM ('Active', 'Vacated', 'Suspended');
CREATE TYPE transport_status AS ENUM ('Active', 'Inactive', 'Maintenance');
CREATE TYPE library_status AS ENUM ('Available', 'On Loan', 'Lost', 'Damaged');
CREATE TYPE asset_status AS ENUM ('In Use', 'Maintenance', 'Retired', 'Lost');
CREATE TYPE maintenance_status AS ENUM ('Open', 'In Progress', 'Resolved', 'Cancelled');
CREATE TYPE maintenance_priority AS ENUM ('Low', 'Medium', 'High', 'Urgent');

-- Boarding dormitories --------------------------------------------------------
CREATE TABLE IF NOT EXISTS boarding_dormitories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  gender text NOT NULL DEFAULT 'Mixed', -- 'Male' | 'Female' | 'Mixed'
  capacity integer NOT NULL DEFAULT 0 CHECK (capacity >= 0),
  warden_name text,
  warden_phone text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS boarding_dormitories_org_idx ON boarding_dormitories (organization_id);

-- Boarding rooms within a dormitory ------------------------------------------
CREATE TABLE IF NOT EXISTS boarding_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  dormitory_id uuid NOT NULL REFERENCES boarding_dormitories (id) ON DELETE CASCADE,
  name text NOT NULL,
  capacity integer NOT NULL DEFAULT 0 CHECK (capacity >= 0),
  occupied_count integer NOT NULL DEFAULT 0 CHECK (occupied_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT boarding_rooms_dormitory_name_unique UNIQUE (dormitory_id, name)
);
CREATE INDEX IF NOT EXISTS boarding_rooms_org_idx ON boarding_rooms (organization_id);
CREATE INDEX IF NOT EXISTS boarding_rooms_dormitory_idx ON boarding_rooms (dormitory_id);

-- Boarding assignments (student -> room) -------------------------------------
CREATE TABLE IF NOT EXISTS boarding_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  room_id uuid NOT NULL REFERENCES boarding_rooms (id) ON DELETE CASCADE,
  status boarding_status NOT NULL DEFAULT 'Active',
  assigned_at timestamptz NOT NULL DEFAULT now(),
  vacated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS boarding_assignments_student_active_unique
  ON boarding_assignments (student_id) WHERE status = 'Active';
CREATE INDEX IF NOT EXISTS boarding_assignments_org_idx ON boarding_assignments (organization_id);
CREATE INDEX IF NOT EXISTS boarding_assignments_student_idx ON boarding_assignments (student_id);
CREATE INDEX IF NOT EXISTS boarding_assignments_room_idx ON boarding_assignments (room_id);
CREATE INDEX IF NOT EXISTS boarding_assignments_status_idx ON boarding_assignments (organization_id, status);

-- Transport vehicles ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS transport_vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  registration_number text NOT NULL,
  vehicle_type text NOT NULL DEFAULT 'Bus', -- 'Bus' | 'Van' | 'Minibus'
  capacity integer NOT NULL DEFAULT 0 CHECK (capacity >= 0),
  driver_name text,
  driver_phone text,
  status transport_status NOT NULL DEFAULT 'Active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT transport_vehicles_registration_unique UNIQUE (organization_id, registration_number)
);
CREATE INDEX IF NOT EXISTS transport_vehicles_org_idx ON transport_vehicles (organization_id);
CREATE INDEX IF NOT EXISTS transport_vehicles_status_idx ON transport_vehicles (organization_id, status);

-- Transport routes ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS transport_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  vehicle_id uuid REFERENCES transport_vehicles (id) ON DELETE SET NULL,
  route_path text NOT NULL DEFAULT '',
  stops text[] NOT NULL DEFAULT '{}',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT transport_routes_org_name_unique UNIQUE (organization_id, name)
);
CREATE INDEX IF NOT EXISTS transport_routes_org_idx ON transport_routes (organization_id);
CREATE INDEX IF NOT EXISTS transport_routes_vehicle_idx ON transport_routes (vehicle_id);

-- Transport student assignments -----------------------------------------------
CREATE TABLE IF NOT EXISTS transport_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  route_id uuid NOT NULL REFERENCES transport_routes (id) ON DELETE CASCADE,
  stop_name text NOT NULL DEFAULT '',
  status transport_status NOT NULL DEFAULT 'Active',
  assigned_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS transport_students_student_active_unique
  ON transport_students (student_id) WHERE status = 'Active';
CREATE INDEX IF NOT EXISTS transport_students_org_idx ON transport_students (organization_id);
CREATE INDEX IF NOT EXISTS transport_students_student_idx ON transport_students (student_id);
CREATE INDEX IF NOT EXISTS transport_students_route_idx ON transport_students (route_id);

-- Library books ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS library_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  title text NOT NULL,
  author text,
  isbn text,
  category text,
  total_copies integer NOT NULL DEFAULT 1 CHECK (total_copies >= 0),
  available_copies integer NOT NULL DEFAULT 0 CHECK (available_copies >= 0),
  status library_status NOT NULL DEFAULT 'Available',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT library_books_available_check CHECK (available_copies <= total_copies)
);
CREATE INDEX IF NOT EXISTS library_books_org_idx ON library_books (organization_id);
CREATE INDEX IF NOT EXISTS library_books_category_idx ON library_books (organization_id, category);
CREATE INDEX IF NOT EXISTS library_books_isbn_idx ON library_books (isbn);

-- Library loans ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS library_loans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES library_books (id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students (id) ON DELETE CASCADE,
  status library_status NOT NULL DEFAULT 'On Loan',
  loaned_at timestamptz NOT NULL DEFAULT now(),
  due_at timestamptz,
  returned_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS library_loans_student_active_unique
  ON library_loans (book_id, student_id) WHERE status = 'On Loan';
CREATE INDEX IF NOT EXISTS library_loans_org_idx ON library_loans (organization_id);
CREATE INDEX IF NOT EXISTS library_loans_book_idx ON library_loans (book_id);
CREATE INDEX IF NOT EXISTS library_loans_student_idx ON library_loans (student_id);
CREATE INDEX IF NOT EXISTS library_loans_status_idx ON library_loans (organization_id, status);

-- Assets ----------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  name text NOT NULL,
  category text,
  serial_number text,
  purchase_date date,
  cost numeric(12, 2),
  status asset_status NOT NULL DEFAULT 'In Use',
  location text,
  assigned_to uuid REFERENCES staff (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS assets_org_idx ON assets (organization_id);
CREATE INDEX IF NOT EXISTS assets_category_idx ON assets (organization_id, category);
CREATE INDEX IF NOT EXISTS assets_status_idx ON assets (organization_id, status);

-- Maintenance requests --------------------------------------------------------
CREATE TABLE IF NOT EXISTS maintenance_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  asset_id uuid REFERENCES assets (id) ON DELETE SET NULL,
  room_id uuid REFERENCES boarding_rooms (id) ON DELETE SET NULL,
  requested_by uuid REFERENCES staff (id) ON DELETE SET NULL,
  status maintenance_status NOT NULL DEFAULT 'Open',
  priority maintenance_priority NOT NULL DEFAULT 'Medium',
  assigned_to uuid REFERENCES staff (id) ON DELETE SET NULL,
  reported_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS maintenance_requests_org_idx ON maintenance_requests (organization_id);
CREATE INDEX IF NOT EXISTS maintenance_requests_asset_idx ON maintenance_requests (asset_id);
CREATE INDEX IF NOT EXISTS maintenance_requests_status_idx ON maintenance_requests (organization_id, status);
CREATE INDEX IF NOT EXISTS maintenance_requests_priority_idx ON maintenance_requests (organization_id, priority);
