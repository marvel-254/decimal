/**
 * Web-facing finance service backed by the shared Neon Postgres module.
 *
 * Route handlers stay thin while web and mobile can share the same backend
 * logic in @decimal/backend/db/finance.ts.
 */
export {
  listFeeStructures,
  listInvoices,
  getFeeStats,
  requestPayment,
  handleCallback,
  type FeeStructure,
  type Invoice,
  type FeeStats,
} from "@decimal/backend/db/finance";
export { getSql } from "@decimal/backend/db/client";
export { mpesa, MpesaClient, type StkPushRequest, type StkPushResponse } from "@decimal/backend/lib/mpesa";
