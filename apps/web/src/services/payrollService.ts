/**
 * HR & payroll service layer.
 *
 * Wraps the shared Neon Postgres payroll module
 * (@decimal/backend/db/payroll, re-exported via @/lib/payroll) for use by
 * Next.js route handlers.
 *
 * Covers: TSC records, TPAD appraisals, payroll runs/lines, statutory
 * remittances, salary slips, and statutory deduction computation.
 */
import {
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
} from "@/lib/payroll";

export type {
  TscRecord,
  TscRecordInput,
  TpadAppraisal,
  TpadAppraisalInput,
  TpadRating,
  PayrollRun,
  PayrollLine,
  StatutoryRemittance,
  RemittanceStatus,
  SalarySlip,
};

/* ---------- TSC records ---------- */

export async function getTscRecords(orgId: string) {
  return listTscRecords(orgId);
}

export async function setTscRecord(
  orgId: string,
  input: TscRecordInput,
): Promise<TscRecord> {
  return upsertTscRecord(orgId, input);
}

/* ---------- TPAD appraisals ---------- */

export async function getTpadAppraisals(
  orgId: string,
  staffId?: string,
): Promise<TpadAppraisal[]> {
  return listTpadAppraisals(orgId, staffId);
}

export async function setTpadAppraisal(
  orgId: string,
  input: TpadAppraisalInput,
): Promise<TpadAppraisal> {
  return upsertTpadAppraisal(orgId, input);
}

/* ---------- Payroll ---------- */

export async function getPayrollRuns(orgId: string): Promise<PayrollRun[]> {
  return listPayrollRuns(orgId);
}

export async function runPayroll(orgId: string, input: {
  payPeriod: string;
  salaryMonth: string;
  createdBy?: string | null;
  staff: Array<{
    staffId: string;
    basicSalary: number;
    houseAllowance?: number;
    commuterAllowance?: number;
    leaveAllowance?: number;
  }>;
}): Promise<PayrollRun> {
  return computePayroll({
    organizationId: orgId,
    payPeriod: input.payPeriod,
    salaryMonth: input.salaryMonth,
    createdBy: input.createdBy ?? null,
    staff: input.staff,
  });
}

export function getStatutoryDeductions(grossPay: number) {
  return computeStatutoryDeductions(grossPay);
}

/* ---------- Statutory remittances ---------- */

export async function getStatutoryRemittances(orgId: string): Promise<StatutoryRemittance[]> {
  return listStatutoryRemittances(orgId);
}

export async function setStatutoryRemittance(
  orgId: string,
  input: {
    authority: string;
    period: string;
    amountDue?: number;
    amountPaid?: number;
    status?: RemittanceStatus;
    dueDate?: string | null;
    paidDate?: string | null;
    reference?: string | null;
    notes?: string | null;
  },
): Promise<StatutoryRemittance> {
  return upsertStatutoryRemittance(orgId, input);
}

/* ---------- Salary slips ---------- */

export async function getSalarySlips(orgId: string): Promise<SalarySlip[]> {
  return listSalarySlips(orgId);
}

export async function createSalarySlip(
  orgId: string,
  payrollRunId: string,
  staffId: string,
): Promise<SalarySlip | null> {
  return generateSalarySlip(orgId, payrollRunId, staffId);
}
