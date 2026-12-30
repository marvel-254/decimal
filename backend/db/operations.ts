/**
 * Operations & auxiliary services backed by Neon Postgres.
 *
 * Tables (migration 006_operations.sql): boarding_dormitories,
 * boarding_rooms, boarding_assignments, transport_vehicles, transport_routes,
 * transport_students, library_books, library_loans, assets,
 * maintenance_requests.
 *
 * All queries are tenant-scoped by organization_id.
 */
import { getSql } from "./client";

const toNumber = (v: unknown): number =>
  typeof v === "string" ? Number(v) : Number(v ?? 0);

/* ===================== Boarding ===================== */

export interface BoardingDormitory {
  id: string;
  organizationId: string;
  name: string;
  gender: string;
  capacity: number;
  wardenName: string | null;
  wardenPhone: string | null;
}

export interface BoardingDormitoryInput {
  name: string;
  gender?: "Male" | "Female" | "Mixed";
  capacity?: number;
  wardenName?: string | null;
  wardenPhone?: string | null;
}

export async function listBoardingDormitories(
  organizationId: string,
): Promise<BoardingDormitory[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, name, gender, capacity,
           warden_name, warden_phone
    FROM boarding_dormitories
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY name
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    name: r.name,
    gender: r.gender,
    capacity: toNumber(r.capacity),
    wardenName: r.warden_name ?? null,
    wardenPhone: r.warden_phone ?? null,
  }));
}

export async function createBoardingDormitory(
  organizationId: string,
  input: BoardingDormitoryInput,
): Promise<BoardingDormitory> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO boarding_dormitories (
      organization_id, name, gender, capacity, warden_name, warden_phone
    ) VALUES (
      ${organizationId}::uuid,
      ${input.name},
      ${input.gender ?? "Mixed"},
      ${input.capacity ?? 0}::int,
      ${input.wardenName ?? null},
      ${input.wardenPhone ?? null}
    )
    RETURNING id, organization_id, name, gender, capacity,
              warden_name, warden_phone
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    name: r.name,
    gender: r.gender,
    capacity: toNumber(r.capacity),
    wardenName: r.warden_name ?? null,
    wardenPhone: r.warden_phone ?? null,
  };
}

/* ===================== Transport ===================== */

export interface TransportVehicle {
  id: string;
  organizationId: string;
  registrationNumber: string;
  vehicleType: string;
  capacity: number;
  driverName: string | null;
  driverPhone: string | null;
  status: string;
}

export interface TransportVehicleInput {
  registrationNumber: string;
  vehicleType?: "Bus" | "Van" | "Minibus";
  capacity?: number;
  driverName?: string | null;
  driverPhone?: string | null;
  status?: "Active" | "Inactive" | "Maintenance";
}

export async function listTransportVehicles(
  organizationId: string,
): Promise<TransportVehicle[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, registration_number, vehicle_type,
           capacity, driver_name, driver_phone, status
    FROM transport_vehicles
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY registration_number
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    registrationNumber: r.registration_number,
    vehicleType: r.vehicle_type,
    capacity: toNumber(r.capacity),
    driverName: r.driver_name ?? null,
    driverPhone: r.driver_phone ?? null,
    status: r.status,
  }));
}

export async function createTransportVehicle(
  organizationId: string,
  input: TransportVehicleInput,
): Promise<TransportVehicle> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO transport_vehicles (
      organization_id, registration_number, vehicle_type, capacity,
      driver_name, driver_phone, status
    ) VALUES (
      ${organizationId}::uuid,
      ${input.registrationNumber},
      ${input.vehicleType ?? "Bus"},
      ${input.capacity ?? 0}::int,
      ${input.driverName ?? null},
      ${input.driverPhone ?? null},
      ${input.status ?? "Active"}::transport_status
    )
    RETURNING id, organization_id, registration_number, vehicle_type,
              capacity, driver_name, driver_phone, status
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    registrationNumber: r.registration_number,
    vehicleType: r.vehicle_type,
    capacity: toNumber(r.capacity),
    driverName: r.driver_name ?? null,
    driverPhone: r.driver_phone ?? null,
    status: r.status,
  };
}

export interface TransportRoute {
  id: string;
  organizationId: string;
  name: string;
  vehicleId: string | null;
  routePath: string;
  stops: string[];
  active: boolean;
}

export interface TransportRouteInput {
  name: string;
  vehicleId?: string | null;
  routePath?: string;
  stops?: string[];
  active?: boolean;
}

export async function listTransportRoutes(
  organizationId: string,
): Promise<TransportRoute[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, name, vehicle_id, route_path,
           stops, active
    FROM transport_routes
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY name
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    name: r.name,
    vehicleId: r.vehicle_id ?? null,
    routePath: r.route_path ?? "",
    stops: Array.isArray(r.stops) ? r.stops : [],
    active: r.active,
  }));
}

export async function createTransportRoute(
  organizationId: string,
  input: TransportRouteInput,
): Promise<TransportRoute> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO transport_routes (
      organization_id, name, vehicle_id, route_path, stops, active
    ) VALUES (
      ${organizationId}::uuid,
      ${input.name},
      ${input.vehicleId ?? null}::uuid,
      ${input.routePath ?? ""},
      ${JSON.stringify(input.stops ?? [])}::text[],
      ${input.active ?? true}
    )
    RETURNING id, organization_id, name, vehicle_id, route_path,
              stops, active
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    name: r.name,
    vehicleId: r.vehicle_id ?? null,
    routePath: r.route_path ?? "",
    stops: Array.isArray(r.stops) ? r.stops : [],
    active: r.active,
  };
}

/* ===================== Library ===================== */

export interface LibraryBook {
  id: string;
  organizationId: string;
  title: string;
  author: string | null;
  isbn: string | null;
  category: string | null;
  totalCopies: number;
  availableCopies: number;
  status: string;
}

export interface LibraryBookInput {
  title: string;
  author?: string | null;
  isbn?: string | null;
  category?: string | null;
  totalCopies?: number;
  availableCopies?: number;
  status?: "Available" | "On Loan" | "Lost" | "Damaged";
}

export async function listLibraryBooks(
  organizationId: string,
): Promise<LibraryBook[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, title, author, isbn, category,
           total_copies, available_copies, status
    FROM library_books
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY title
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    title: r.title,
    author: r.author ?? null,
    isbn: r.isbn ?? null,
    category: r.category ?? null,
    totalCopies: toNumber(r.total_copies),
    availableCopies: toNumber(r.available_copies),
    status: r.status,
  }));
}

export async function createLibraryBook(
  organizationId: string,
  input: LibraryBookInput,
): Promise<LibraryBook> {
  const sql = getSql();
  const total = input.totalCopies ?? 1;
  const available = input.availableCopies ?? total;
  const rows = (await sql`
    INSERT INTO library_books (
      organization_id, title, author, isbn, category,
      total_copies, available_copies, status
    ) VALUES (
      ${organizationId}::uuid,
      ${input.title},
      ${input.author ?? null},
      ${input.isbn ?? null},
      ${input.category ?? null},
      ${total}::int,
      ${available}::int,
      ${input.status ?? "Available"}::library_status
    )
    RETURNING id, organization_id, title, author, isbn, category,
              total_copies, available_copies, status
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    title: r.title,
    author: r.author ?? null,
    isbn: r.isbn ?? null,
    category: r.category ?? null,
    totalCopies: toNumber(r.total_copies),
    availableCopies: toNumber(r.available_copies),
    status: r.status,
  };
}

export interface LibraryLoan {
  id: string;
  organizationId: string;
  bookId: string;
  studentId: string;
  status: string;
  loanedAt: string | null;
  dueAt: string | null;
  returnedAt: string | null;
}

export interface LibraryLoanInput {
  bookId: string;
  studentId: string;
  dueAt?: string | null;
}

export async function listLibraryLoans(
  organizationId: string,
): Promise<LibraryLoan[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, book_id, student_id, status,
           loaned_at, due_at, returned_at
    FROM library_loans
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY loaned_at DESC
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    bookId: r.book_id,
    studentId: r.student_id,
    status: r.status,
    loanedAt: r.loaned_at ? String(r.loaned_at) : null,
    dueAt: r.due_at ? String(r.due_at) : null,
    returnedAt: r.returned_at ? String(r.returned_at) : null,
  }));
}

export async function createLibraryLoan(
  organizationId: string,
  input: LibraryLoanInput,
): Promise<LibraryLoan> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO library_loans (
      organization_id, book_id, student_id, status, loaned_at, due_at
    ) VALUES (
      ${organizationId}::uuid,
      ${input.bookId}::uuid,
      ${input.studentId}::uuid,
      'On Loan'::library_status,
      now(),
      ${input.dueAt ?? null}::timestamptz
    )
    RETURNING id, organization_id, book_id, student_id, status,
              loaned_at, due_at, returned_at
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    bookId: r.book_id,
    studentId: r.student_id,
    status: r.status,
    loanedAt: r.loaned_at ? String(r.loaned_at) : null,
    dueAt: r.due_at ? String(r.due_at) : null,
    returnedAt: r.returned_at ? String(r.returned_at) : null,
  };
}

/* ===================== Assets ===================== */

export interface Asset {
  id: string;
  organizationId: string;
  name: string;
  category: string | null;
  serialNumber: string | null;
  purchaseDate: string | null;
  cost: number | null;
  status: string;
  location: string | null;
  assignedTo: string | null;
}

export interface AssetInput {
  name: string;
  category?: string | null;
  serialNumber?: string | null;
  purchaseDate?: string | null;
  cost?: number | null;
  status?: "In Use" | "Maintenance" | "Retired" | "Lost";
  location?: string | null;
  assignedTo?: string | null;
}

export async function listAssets(
  organizationId: string,
): Promise<Asset[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, name, category, serial_number,
           purchase_date, cost, status, location, assigned_to
    FROM assets
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY name
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    name: r.name,
    category: r.category ?? null,
    serialNumber: r.serial_number ?? null,
    purchaseDate: r.purchase_date ? String(r.purchase_date) : null,
    cost: r.cost ? toNumber(r.cost) : null,
    status: r.status,
    location: r.location ?? null,
    assignedTo: r.assigned_to ?? null,
  }));
}

export async function createAsset(
  organizationId: string,
  input: AssetInput,
): Promise<Asset> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO assets (
      organization_id, name, category, serial_number, purchase_date,
      cost, status, location, assigned_to
    ) VALUES (
      ${organizationId}::uuid,
      ${input.name},
      ${input.category ?? null},
      ${input.serialNumber ?? null},
      ${input.purchaseDate ?? null}::date,
      ${input.cost ?? null}::numeric,
      ${input.status ?? "In Use"}::asset_status,
      ${input.location ?? null},
      ${input.assignedTo ?? null}::uuid
    )
    RETURNING id, organization_id, name, category, serial_number,
              purchase_date, cost, status, location, assigned_to
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    name: r.name,
    category: r.category ?? null,
    serialNumber: r.serial_number ?? null,
    purchaseDate: r.purchase_date ? String(r.purchase_date) : null,
    cost: r.cost ? toNumber(r.cost) : null,
    status: r.status,
    location: r.location ?? null,
    assignedTo: r.assigned_to ?? null,
  };
}

/* ===================== Maintenance ===================== */

export interface MaintenanceRequest {
  id: string;
  organizationId: string;
  title: string;
  description: string | null;
  assetId: string | null;
  roomId: string | null;
  requestedBy: string | null;
  status: string;
  priority: string;
  assignedTo: string | null;
  reportedAt: string | null;
  resolvedAt: string | null;
}

export interface MaintenanceRequestInput {
  title: string;
  description?: string | null;
  assetId?: string | null;
  roomId?: string | null;
  requestedBy?: string | null;
  status?: "Open" | "In Progress" | "Resolved" | "Cancelled";
  priority?: "Low" | "Medium" | "High" | "Urgent";
  assignedTo?: string | null;
}

export async function listMaintenanceRequests(
  organizationId: string,
): Promise<MaintenanceRequest[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, title, description, asset_id,
           room_id, requested_by, status, priority, assigned_to,
           reported_at, resolved_at
    FROM maintenance_requests
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY reported_at DESC
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    title: r.title,
    description: r.description ?? null,
    assetId: r.asset_id ?? null,
    roomId: r.room_id ?? null,
    requestedBy: r.requested_by ?? null,
    status: r.status,
    priority: r.priority,
    assignedTo: r.assigned_to ?? null,
    reportedAt: r.reported_at ? String(r.reported_at) : null,
    resolvedAt: r.resolved_at ? String(r.resolved_at) : null,
  }));
}

export async function createMaintenanceRequest(
  organizationId: string,
  input: MaintenanceRequestInput,
): Promise<MaintenanceRequest> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO maintenance_requests (
      organization_id, title, description, asset_id, room_id,
      requested_by, status, priority, assigned_to
    ) VALUES (
      ${organizationId}::uuid,
      ${input.title},
      ${input.description ?? null},
      ${input.assetId ?? null}::uuid,
      ${input.roomId ?? null}::uuid,
      ${input.requestedBy ?? null}::uuid,
      ${input.status ?? "Open"}::maintenance_status,
      ${input.priority ?? "Medium"}::maintenance_priority,
      ${input.assignedTo ?? null}::uuid
    )
    RETURNING id, organization_id, title, description, asset_id,
              room_id, requested_by, status, priority, assigned_to,
              reported_at, resolved_at
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    title: r.title,
    description: r.description ?? null,
    assetId: r.asset_id ?? null,
    roomId: r.room_id ?? null,
    requestedBy: r.requested_by ?? null,
    status: r.status,
    priority: r.priority,
    assignedTo: r.assigned_to ?? null,
    reportedAt: r.reported_at ? String(r.reported_at) : null,
    resolvedAt: r.resolved_at ? String(r.resolved_at) : null,
  };
}

export async function resolveMaintenanceRequest(
  id: string,
  organizationId: string,
): Promise<MaintenanceRequest | null> {
  const sql = getSql();
  const rows = (await sql`
    UPDATE maintenance_requests
    SET status = 'Resolved'::maintenance_status,
        resolved_at = now(),
        updated_at = now()
    WHERE id = ${id}::uuid
      AND organization_id = ${organizationId}::uuid
    RETURNING id, organization_id, title, description, asset_id,
              room_id, requested_by, status, priority, assigned_to,
              reported_at, resolved_at
  `) as any[];
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id,
    title: r.title,
    description: r.description ?? null,
    assetId: r.asset_id ?? null,
    roomId: r.room_id ?? null,
    requestedBy: r.requested_by ?? null,
    status: r.status,
    priority: r.priority,
    assignedTo: r.assigned_to ?? null,
    reportedAt: r.reported_at ? String(r.reported_at) : null,
    resolvedAt: r.resolved_at ? String(r.resolved_at) : null,
  };
}

/* ===================== Operations Dashboard Rollup ===================== */

export interface OperationsStats {
  boardingOccupancy: number;
  activeVehicles: number;
  activeRoutes: number;
  libraryBooks: number;
  booksOnLoan: number;
  totalAssets: number;
  openMaintenanceRequests: number;
}

export async function getOperationsStats(
  organizationId: string,
): Promise<OperationsStats> {
  const sql = getSql();

  const [
    boardingRows,
    vehicleRows,
    routeRows,
    bookRows,
    loanRows,
    assetRows,
    maintenanceRows,
  ] = await Promise.all([
    sql`
      SELECT COALESCE(SUM(occupied_count), 0) AS occ,
             COALESCE(SUM(capacity), 0) AS cap
      FROM boarding_rooms
      WHERE organization_id = ${organizationId}::uuid
    `,
    sql`
      SELECT COUNT(*)::int AS n
      FROM transport_vehicles
      WHERE organization_id = ${organizationId}::uuid
        AND status = 'Active'::transport_status
    `,
    sql`
      SELECT COUNT(*)::int AS n
      FROM transport_routes
      WHERE organization_id = ${organizationId}::uuid
        AND active = true
    `,
    sql`
      SELECT COUNT(*)::int AS n
      FROM library_books
      WHERE organization_id = ${organizationId}::uuid
    `,
    sql`
      SELECT COUNT(*)::int AS n
      FROM library_loans
      WHERE organization_id = ${organizationId}::uuid
        AND status = 'On Loan'::library_status
    `,
    sql`
      SELECT COUNT(*)::int AS n
      FROM assets
      WHERE organization_id = ${organizationId}::uuid
    `,
    sql`
      SELECT COUNT(*)::int AS n
      FROM maintenance_requests
      WHERE organization_id = ${organizationId}::uuid
        AND status = 'Open'::maintenance_status
    `,
  ]);

  const occ = toNumber((boardingRows as any[])[0]?.occ ?? 0);
  const cap = toNumber((boardingRows as any[])[0]?.cap ?? 0);

  return {
    boardingOccupancy: cap > 0 ? Math.round((occ / cap) * 1000) / 10 : 0,
    activeVehicles: toNumber((vehicleRows as any[])[0]?.n ?? 0),
    activeRoutes: toNumber((routeRows as any[])[0]?.n ?? 0),
    libraryBooks: toNumber((bookRows as any[])[0]?.n ?? 0),
    booksOnLoan: toNumber((loanRows as any[])[0]?.n ?? 0),
    totalAssets: toNumber((assetRows as any[])[0]?.n ?? 0),
    openMaintenanceRequests: toNumber((maintenanceRows as any[])[0]?.n ?? 0),
  };
}
