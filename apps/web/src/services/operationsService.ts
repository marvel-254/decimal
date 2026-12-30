/**
 * Operations & auxiliary service layer.
 *
 * Wraps the shared Neon Postgres operations module
 * (@decimal/backend/db/operations, re-exported via @/lib/operations)
 * for use by Next.js route handlers.
 *
 * Covers: boarding dormitories/rooms/assignments, transport vehicles/routes,
 * library books/loans, assets, maintenance requests.
 */
import {
  listBoardingDormitories,
  createBoardingDormitory,
  type BoardingDormitoryInput,
  listTransportVehicles,
  createTransportVehicle,
  type TransportVehicleInput,
  listTransportRoutes,
  createTransportRoute,
  type TransportRouteInput,
  listLibraryBooks,
  createLibraryBook,
  type LibraryBookInput,
  listLibraryLoans,
  createLibraryLoan,
  type LibraryLoanInput,
  listAssets,
  createAsset,
  type AssetInput,
  listMaintenanceRequests,
  createMaintenanceRequest,
  resolveMaintenanceRequest,
  type MaintenanceRequestInput,
  getOperationsStats,
  type OperationsStats,
} from "@/lib/operations";

export type {
  BoardingDormitoryInput,
  TransportVehicleInput,
  TransportRouteInput,
  LibraryBookInput,
  LibraryLoanInput,
  AssetInput,
  MaintenanceRequestInput,
  OperationsStats,
};

/* ---------- Boarding ---------- */

export async function getBoardingDormitories(
  organizationId: string,
): Promise<
  Array<{
    id: string;
    organizationId: string;
    name: string;
    gender: string;
    capacity: number;
    wardenName: string | null;
    wardenPhone: string | null;
  }>
> {
  return listBoardingDormitories(organizationId);
}

export async function addBoardingDormitory(
  organizationId: string,
  input: BoardingDormitoryInput,
): Promise<{
  id: string;
  organizationId: string;
  name: string;
  gender: string;
  capacity: number;
  wardenName: string | null;
  wardenPhone: string | null;
}> {
  return createBoardingDormitory(organizationId, input);
}

/* ---------- Transport ---------- */

export async function getTransportVehicles(
  organizationId: string,
): Promise<
  Array<{
    id: string;
    organizationId: string;
    registrationNumber: string;
    vehicleType: string;
    capacity: number;
    driverName: string | null;
    driverPhone: string | null;
    status: string;
  }>
> {
  return listTransportVehicles(organizationId);
}

export async function addTransportVehicle(
  organizationId: string,
  input: TransportVehicleInput,
): Promise<{
  id: string;
  organizationId: string;
  registrationNumber: string;
  vehicleType: string;
  capacity: number;
  driverName: string | null;
  driverPhone: string | null;
  status: string;
}> {
  return createTransportVehicle(organizationId, input);
}

export async function getTransportRoutes(
  organizationId: string,
): Promise<
  Array<{
    id: string;
    organizationId: string;
    name: string;
    vehicleId: string | null;
    routePath: string;
    stops: string[];
    active: boolean;
  }>
> {
  return listTransportRoutes(organizationId);
}

export async function addTransportRoute(
  organizationId: string,
  input: TransportRouteInput,
): Promise<{
  id: string;
  organizationId: string;
  name: string;
  vehicleId: string | null;
  routePath: string;
  stops: string[];
  active: boolean;
}> {
  return createTransportRoute(organizationId, input);
}

/* ---------- Library ---------- */

export async function getLibraryBooks(
  organizationId: string,
): Promise<
  Array<{
    id: string;
    organizationId: string;
    title: string;
    author: string | null;
    isbn: string | null;
    category: string | null;
    totalCopies: number;
    availableCopies: number;
    status: string;
  }>
> {
  return listLibraryBooks(organizationId);
}

export async function addLibraryBook(
  organizationId: string,
  input: LibraryBookInput,
): Promise<{
  id: string;
  organizationId: string;
  title: string;
  author: string | null;
  isbn: string | null;
  category: string | null;
  totalCopies: number;
  availableCopies: number;
  status: string;
}> {
  return createLibraryBook(organizationId, input);
}

export async function getLibraryLoans(
  organizationId: string,
): Promise<
  Array<{
    id: string;
    organizationId: string;
    bookId: string;
    studentId: string;
    status: string;
    loanedAt: string | null;
    dueAt: string | null;
    returnedAt: string | null;
  }>
> {
  return listLibraryLoans(organizationId);
}

export async function addLibraryLoan(
  organizationId: string,
  input: LibraryLoanInput,
): Promise<{
  id: string;
  organizationId: string;
  bookId: string;
  studentId: string;
  status: string;
  loanedAt: string | null;
  dueAt: string | null;
  returnedAt: string | null;
}> {
  return createLibraryLoan(organizationId, input);
}

/* ---------- Assets ---------- */

export async function getAssets(
  organizationId: string,
): Promise<
  Array<{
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
  }>
> {
  return listAssets(organizationId);
}

export async function addAsset(
  organizationId: string,
  input: AssetInput,
): Promise<{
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
}> {
  return createAsset(organizationId, input);
}

/* ---------- Maintenance ---------- */

export async function getMaintenanceRequests(
  organizationId: string,
): Promise<
  Array<{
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
  }>
> {
  return listMaintenanceRequests(organizationId);
}

export async function addMaintenanceRequest(
  organizationId: string,
  input: MaintenanceRequestInput,
): Promise<{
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
}> {
  return createMaintenanceRequest(organizationId, input);
}

export async function completeMaintenanceRequest(
  id: string,
  organizationId: string,
): Promise<{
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
} | null> {
  return resolveMaintenanceRequest(id, organizationId);
}

/* ---------- Stats ---------- */

export async function getStats(
  organizationId: string,
): Promise<OperationsStats> {
  return getOperationsStats(organizationId);
}
