/**
 * Web-facing HR & payroll service backed by the shared Neon Postgres module.
 *
 * Route handlers stay thin while web and mobile can share the same backend
 * logic in @decimal/backend/db/payroll.ts.
 */
export {
  listTscRecords,
  upsertTscRecord,
  listTpadAppraisals,
  upsertTpadAppraisal,
  listPayrollRuns,
  computePayroll,
  computeStatutoryDeductions,
  listStatutoryRemittances,
  upsertStatutoryRemittance,
  listSalarySlips,
  generateSalarySlip,
  type TscRecord,
  type TscRecordInput,
  type TpadAppraisal,
  type TpadAppraisalInput,
  type TpadRating,
  type PayrollRun,
  type PayrollLine,
  type StatutoryRemittance,
  type RemittanceStatus,
  type SalarySlip,
} from "@decimal/backend/db/payroll";
export { getSql } from "@decimal/backend/db/client";
