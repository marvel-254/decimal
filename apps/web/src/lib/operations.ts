/**
 * Web-facing operations & auxiliary services backed by the shared Neon Postgres
 * module (@decimal/backend/db/operations).
 *
 * Route handlers stay thin while web and mobile can share the same backend
 * logic in @decimal/backend/db/operations.ts.
 */
export {
  listBoardingDormitories,
  createBoardingDormitory,
  type BoardingDormitory,
  type BoardingDormitoryInput,
  listTransportVehicles,
  createTransportVehicle,
  type TransportVehicle,
  type TransportVehicleInput,
  listTransportRoutes,
  createTransportRoute,
  type TransportRoute,
  type TransportRouteInput,
  listLibraryBooks,
  createLibraryBook,
  type LibraryBook,
  type LibraryBookInput,
  listLibraryLoans,
  createLibraryLoan,
  type LibraryLoan,
  type LibraryLoanInput,
  listAssets,
  createAsset,
  type Asset,
  type AssetInput,
  listMaintenanceRequests,
  createMaintenanceRequest,
  resolveMaintenanceRequest,
  type MaintenanceRequest,
  type MaintenanceRequestInput,
  getOperationsStats,
  type OperationsStats,
} from "@decimal/backend/db/operations";
export { getSql } from "@decimal/backend/db/client";
