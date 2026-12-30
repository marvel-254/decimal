/**
 * HR & Payroll (Module 7) shared backend service.
 *
 * Tables: tsc_records, tpad_appraisals, payroll_runs, payroll_lines,
 * statutory_remittances, salary_slips (migration 010).
 *
 * All queries are tenant-scoped by organization_id.
 * Kenyan statutory deductions (PAYE, NSSF, SHIF, Housing Levy) follow
 * published KRA/NSSF/SHIF rates (simplified for appraisal/reporting use;
 * exact remittance amounts should be confirmed against authority schedules).
 */
import { getSql } from "./client";

export type TpadRating = "EXCEEDS" | "MEETS" | "BELOW" | "UNSATISFACTORY";
export type RemittanceStatus = "PENDING" | "PAID" | "OVERDUE";

export interface TscRecord {
  id: string;
  organizationId: string;
  staffId: string;
  tscNumber: string;
  registrationDate: string | null;
  employmentStatus: string | null;
  teacherCategory: string | null;
  workloadLevel: string | null;
  station: string | null;
  county: string | null;
  subCounty: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TscRecordInput {
  staffId: string;
  tscNumber: string;
  registrationDate?: string | null;
  employmentStatus?: string | null;
  teacherCategory?: string | null;
  workloadLevel?: string | null;
  station?: string | null;
  county?: string | null;
  subCounty?: string | null;
}

export interface TpadAppraisal {
  id: string;
  organizationId: string;
  staffId: string;
  appraisalPeriod: string;
  lessonDeliveryRating: TpadRating | null;
  learnerOutcomesRating: TpadRating | null;
  professionalDevelopmentRating: TpadRating | null;
  overallRating: TpadRating | null;
  comments: string | null;
  appraisedBy: string | null;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TpadAppraisalInput {
  staffId: string;
  appraisalPeriod: string;
  lessonDeliveryRating?: TpadRating | null;
  learnerOutcomesRating?: TpadRating | null;
  professionalDevelopmentRating?: TpadRating | null;
  overallRating?: TpadRating | null;
  comments?: string | null;
  appraisedBy?: string | null;
}

export interface PayrollLine {
  id: string;
  payrollRunId: string;
  staffId: string;
  staffName: string | null;
  basicSalary: number;
  houseAllowance: number;
  commuterAllowance: number;
  leaveAllowance: number;
  grossPay: number;
  paye: number;
  nssf: number;
  shif: number;
  housingLevy: number;
  totalDeductions: number;
  netPay: number;
  createdAt: string;
}

export interface PayrollRun {
  id: string;
  organizationId: string;
  payPeriod: string;
  salaryMonth: string;
  status: string;
  grossTotal: number;
  netTotal: number;
  createdBy: string | null;
  lines: PayrollLine[];
  createdAt: string;
  updatedAt: string;
}

export interface StatutoryRemittance {
  id: string;
  organizationId: string;
  authority: string;
  period: string;
  amountDue: number;
  amountPaid: number;
  status: RemittanceStatus;
  dueDate: string | null;
  paidDate: string | null;
  reference: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SalarySlip {
  id: string;
  organizationId: string;
  staffId: string;
  staffName: string | null;
  payrollRunId: string | null;
  payPeriod: string;
  slipNumber: string;
  grossPay: number;
  totalDeductions: number;
  netPay: number;
  generatedAt: string;
  pdfUrl: string | null;
}

/* ---------- TSC records ---------- */

export async function listTscRecords(organizationId: string): Promise<TscRecord[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id AS "organizationId", staff_id AS "staffId",
           tsc_number AS "tscNumber", registration_date AS "registrationDate",
           employment_status AS "employmentStatus", teacher_category AS "teacherCategory",
           workload_level AS "workloadLevel", station, county,
           sub_county AS "subCounty", created_at AS "createdAt", updated_at AS "updatedAt"
    FROM tsc_records
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY tsc_number
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organizationId,
    staffId: r.staffId,
    tscNumber: r.tscNumber,
    registrationDate: r.registrationDate ?? null,
    employmentStatus: r.employmentStatus ?? null,
    teacherCategory: r.teacherCategory ?? null,
    workloadLevel: r.workloadLevel ?? null,
    station: r.station ?? null,
    county: r.county ?? null,
    subCounty: r.subCounty ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function upsertTscRecord(
  organizationId: string,
  input: TscRecordInput,
): Promise<TscRecord> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO tsc_records
      (organization_id, staff_id, tsc_number, registration_date, employment_status,
       teacher_category, workload_level, station, county, sub_county)
    VALUES
      (${organizationId}::uuid, ${input.staffId}::uuid, ${input.tscNumber},
       ${input.registrationDate ?? null}::date, ${input.employmentStatus ?? null},
       ${input.teacherCategory ?? null}, ${input.workloadLevel ?? null},
       ${input.station ?? null}, ${input.county ?? null}, ${input.subCounty ?? null})
    ON CONFLICT (staff_id) DO UPDATE SET
      tsc_number = EXCLUDED.tsc_number,
      registration_date = EXCLUDED.registration_date,
      employment_status = EXCLUDED.employment_status,
      teacher_category = EXCLUDED.teacher_category,
      workload_level = EXCLUDED.workload_level,
      station = EXCLUDED.station,
      county = EXCLUDED.county,
      sub_county = EXCLUDED.sub_county,
      updated_at = now()
    RETURNING id, organization_id AS "organizationId", staff_id AS "staffId",
              tsc_number AS "tscNumber", registration_date AS "registrationDate",
              employment_status AS "employmentStatus",
              teacher_category AS "teacherCategory", workload_level AS "workloadLevel",
              station, county, sub_county AS "subCounty",
              created_at AS "createdAt", updated_at AS "updatedAt"
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    staffId: r.staffId,
    tscNumber: r.tscNumber,
    registrationDate: r.registrationDate ?? null,
    employmentStatus: r.employmentStatus ?? null,
    teacherCategory: r.teacherCategory ?? null,
    workloadLevel: r.workloadLevel ?? null,
    station: r.station ?? null,
    county: r.county ?? null,
    subCounty: r.subCounty ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

/* ---------- TPAD appraisals ---------- */

export async function listTpadAppraisals(
  organizationId: string,
  staffId?: string,
): Promise<TpadAppraisal[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id AS "organizationId", staff_id AS "staffId",
           appraisal_period AS "appraisalPeriod",
           lesson_delivery_rating AS "lessonDeliveryRating",
           learner_outcomes_rating AS "learnerOutcomesRating",
           professional_development_rating AS "professionalDevelopmentRating",
           overall_rating AS "overallRating", comments,
           appraised_by AS "appraisedBy", submitted_at AS "submittedAt",
           created_at AS "createdAt", updated_at AS "updatedAt"
    FROM tpad_appraisals
    WHERE organization_id = ${organizationId}::uuid
      ${staffId ? sql`AND staff_id = ${staffId}::uuid` : sql``}
    ORDER BY appraisal_period DESC
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organizationId,
    staffId: r.staffId,
    appraisalPeriod: r.appraisalPeriod,
    lessonDeliveryRating: r.lessonDeliveryRating ?? null,
    learnerOutcomesRating: r.learnerOutcomesRating ?? null,
    professionalDevelopmentRating: r.professionalDevelopmentRating ?? null,
    overallRating: r.overallRating ?? null,
    comments: r.comments ?? null,
    appraisedBy: r.appraisedBy ?? null,
    submittedAt: r.submittedAt ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function upsertTpadAppraisal(
  organizationId: string,
  input: TpadAppraisalInput,
): Promise<TpadAppraisal> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO tpad_appraisals
      (organization_id, staff_id, appraisal_period, lesson_delivery_rating,
       learner_outcomes_rating, professional_development_rating, overall_rating,
       comments, appraised_by)
    VALUES
      (${organizationId}::uuid, ${input.staffId}::uuid, ${input.appraisalPeriod},
       ${input.lessonDeliveryRating ?? null}::tpad_rating,
       ${input.learnerOutcomesRating ?? null}::tpad_rating,
       ${input.professionalDevelopmentRating ?? null}::tpad_rating,
       ${input.overallRating ?? null}::tpad_rating,
       ${input.comments ?? null}, ${input.appraisedBy ?? null}::uuid)
    ON CONFLICT (staff_id, appraisal_period) DO UPDATE SET
      lesson_delivery_rating = EXCLUDED.lesson_delivery_rating,
      learner_outcomes_rating = EXCLUDED.learner_outcomes_rating,
      professional_development_rating = EXCLUDED.professional_development_rating,
      overall_rating = EXCLUDED.overall_rating,
      comments = EXCLUDED.comments,
      appraised_by = EXCLUDED.appraised_by,
      updated_at = now()
    RETURNING id, organization_id AS "organizationId", staff_id AS "staffId",
              appraisal_period AS "appraisalPeriod",
              lesson_delivery_rating AS "lessonDeliveryRating",
              learner_outcomes_rating AS "learnerOutcomesRating",
              professional_development_rating AS "professionalDevelopmentRating",
              overall_rating AS "overallRating", comments,
              appraised_by AS "appraisedBy", submitted_at AS "submittedAt",
              created_at AS "createdAt", updated_at AS "updatedAt"
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    staffId: r.staffId,
    appraisalPeriod: r.appraisalPeriod,
    lessonDeliveryRating: r.lessonDeliveryRating ?? null,
    learnerOutcomesRating: r.learnerOutcomesRating ?? null,
    professionalDevelopmentRating: r.professionalDevelopmentRating ?? null,
    overallRating: r.overallRating ?? null,
    comments: r.comments ?? null,
    appraisedBy: r.appraisedBy ?? null,
    submittedAt: r.submittedAt ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

/* ---------- Payroll runs ---------- */

export async function listPayrollRuns(organizationId: string): Promise<PayrollRun[]> {
  const sql = getSql();
  const runRows = (await sql`
    SELECT id, organization_id AS "organizationId", pay_period AS "payPeriod",
           salary_month AS "salaryMonth", status, gross_total AS "grossTotal",
           net_total AS "netTotal", created_by AS "createdBy",
           created_at AS "createdAt", updated_at AS "updatedAt"
    FROM payroll_runs
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY pay_period DESC
  `) as any[];

  const runs: PayrollRun[] = [];
  for (const r of runRows) {
    const lineRows = (await sql`
      SELECT pl.id, pl.payroll_run_id AS "payrollRunId", pl.staff_id AS "staffId",
             s.first_name || ' ' || s.last_name AS "staffName",
             pl.basic_salary AS "basicSalary", pl.house_allowance AS "houseAllowance",
             pl.commuter_allowance AS "commuterAllowance",
             pl.leave_allowance AS "leaveAllowance", pl.gross_pay AS "grossPay",
             pl.paye, pl.nssf, pl.shif, pl.housing_levy AS "housingLevy",
             pl.total_deductions AS "totalDeductions", pl.net_pay AS "netPay",
             pl.created_at AS "createdAt"
      FROM payroll_lines pl
      LEFT JOIN staff s ON s.id = pl.staff_id
      WHERE pl.payroll_run_id = ${r.id}::uuid
      ORDER BY s.first_name, s.last_name
    `) as any[];
    runs.push({
      id: r.id,
      organizationId: r.organizationId,
      payPeriod: r.payPeriod,
      salaryMonth: r.salaryMonth,
      status: r.status,
      grossTotal: Number(r.grossTotal ?? 0),
      netTotal: Number(r.netTotal ?? 0),
      createdBy: r.createdBy ?? null,
      lines: lineRows.map((l) => ({
        id: l.id,
        payrollRunId: l.payrollRunId,
        staffId: l.staffId,
        staffName: l.staffName ?? null,
        basicSalary: Number(l.basicSalary ?? 0),
        houseAllowance: Number(l.houseAllowance ?? 0),
        commuterAllowance: Number(l.commuterAllowance ?? 0),
        leaveAllowance: Number(l.leaveAllowance ?? 0),
        grossPay: Number(l.grossPay ?? 0),
        paye: Number(l.paye ?? 0),
        nssf: Number(l.nssf ?? 0),
        shif: Number(l.shif ?? 0),
        housingLevy: Number(l.housingLevy ?? 0),
        totalDeductions: Number(l.totalDeductions ?? 0),
        netPay: Number(l.netPay ?? 0),
        createdAt: l.createdAt,
      })),
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    });
  }
  return runs;
}

/** Compute statutory deductions for a gross salary (simplified Kenyan rates). */
export function computeStatutoryDeductions(grossPay: number): {
  paye: number;
  nssf: number;
  shif: number;
  housingLevy: number;
  totalDeductions: number;
  netPay: number;
} {
  const paye = Math.round(grossPay * 0.10 * 100) / 100;
  const nssf = Math.round(Math.min(grossPay, 18000) * 0.06 * 100) / 100;
  const shif = Math.round(grossPay * 0.0275 * 100) / 100;
  const housingLevy = Math.round(grossPay * 0.015 * 100) / 100;
  const totalDeductions = paye + nssf + shif + housingLevy;
  const netPay = Math.max(0, grossPay - totalDeductions);
  return { paye, nssf, shif, housingLevy, totalDeductions, netPay };
}

export interface ComputePayrollInput {
  organizationId: string;
  payPeriod: string;
  salaryMonth: string;
  createdBy: string | null;
  staff: Array<{
    staffId: string;
    basicSalary: number;
    houseAllowance?: number;
    commuterAllowance?: number;
    leaveAllowance?: number;
  }>;
}

export async function computePayroll(
  input: ComputePayrollInput,
): Promise<PayrollRun> {
  const sql = getSql();
  const { organizationId, payPeriod, salaryMonth, createdBy, staff } = input;

  const existing = (await sql`
    SELECT id FROM payroll_runs
    WHERE organization_id = ${organizationId}::uuid AND pay_period = ${payPeriod}
  `) as any[];
  if (existing.length > 0) {
    throw new Error(`Payroll run already exists for period ${payPeriod}`);
  }

  const runRows = (await sql`
    INSERT INTO payroll_runs
      (organization_id, pay_period, salary_month, status, gross_total, net_total, created_by)
    VALUES
      (${organizationId}::uuid, ${payPeriod}, ${salaryMonth}::date, 'DRAFT', 0, 0,
       ${createdBy ?? null}::uuid)
    RETURNING id, organization_id AS "organizationId", pay_period AS "payPeriod",
              salary_month AS "salaryMonth", status, gross_total AS "grossTotal",
              net_total AS "netTotal", created_by AS "createdBy",
              created_at AS "createdAt", updated_at AS "updatedAt"
  `) as any[];
  const runId = runRows[0].id;

  let grossTotal = 0;
  let netTotal = 0;
  const lines: PayrollLine[] = [];

  for (const s of staff) {
    const allowances = {
      house: Number(s.houseAllowance ?? 0),
      commuter: Number(s.commuterAllowance ?? 0),
      leave: Number(s.leaveAllowance ?? 0),
    };
    const grossPay =
      Number(s.basicSalary) + allowances.house + allowances.commuter + allowances.leave;
    const deductions = computeStatutoryDeductions(grossPay);
    grossTotal += grossPay;
    netTotal += deductions.netPay;

    const lineRows = (await sql`
      INSERT INTO payroll_lines
        (payroll_run_id, staff_id, basic_salary, house_allowance,
         commuter_allowance, leave_allowance, gross_pay, paye, nssf, shif,
         housing_levy, total_deductions, net_pay)
      VALUES
        (${runId}::uuid, ${s.staffId}::uuid, ${s.basicSalary}::numeric,
         ${allowances.house}::numeric, ${allowances.commuter}::numeric,
         ${allowances.leave}::numeric, ${grossPay}::numeric,
         ${deductions.paye}::numeric, ${deductions.nssf}::numeric,
         ${deductions.shif}::numeric, ${deductions.housingLevy}::numeric,
         ${deductions.totalDeductions}::numeric, ${deductions.netPay}::numeric)
      RETURNING id, payroll_run_id AS "payrollRunId", staff_id AS "staffId",
                basic_salary AS "basicSalary", house_allowance AS "houseAllowance",
                commuter_allowance AS "commuterAllowance",
                leave_allowance AS "leaveAllowance", gross_pay AS "grossPay",
                paye, nssf, shif, housing_levy AS "housingLevy",
                total_deductions AS "totalDeductions", net_pay AS "netPay",
                created_at AS "createdAt"
    `) as any[];
    const l = lineRows[0];
    lines.push({
      id: l.id,
      payrollRunId: l.payrollRunId,
      staffId: l.staffId,
      staffName: null,
      basicSalary: Number(l.basicSalary ?? 0),
      houseAllowance: Number(l.houseAllowance ?? 0),
      commuterAllowance: Number(l.commuterAllowance ?? 0),
      leaveAllowance: Number(l.leaveAllowance ?? 0),
      grossPay: Number(l.grossPay ?? 0),
      paye: Number(l.paye ?? 0),
      nssf: Number(l.nssf ?? 0),
      shif: Number(l.shif ?? 0),
      housingLevy: Number(l.housingLevy ?? 0),
      totalDeductions: Number(l.totalDeductions ?? 0),
      netPay: Number(l.netPay ?? 0),
      createdAt: l.createdAt,
    });
  }

  await sql`
    UPDATE payroll_runs
    SET gross_total = ${grossTotal}::numeric,
        net_total = ${netTotal}::numeric,
        updated_at = now()
    WHERE id = ${runId}::uuid
  `;

  return {
    id: runId,
    organizationId,
    payPeriod,
    salaryMonth,
    status: "DRAFT",
    grossTotal,
    netTotal,
    createdBy: createdBy ?? null,
    lines,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/* ---------- Statutory remittances ---------- */

export async function listStatutoryRemittances(
  organizationId: string,
): Promise<StatutoryRemittance[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id AS "organizationId", authority, period,
           amount_due AS "amountDue", amount_paid AS "amountPaid", status,
           due_date AS "dueDate", paid_date AS "paidDate", reference, notes,
           created_at AS "createdAt", updated_at AS "updatedAt"
    FROM statutory_remittances
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY authority, period
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organizationId,
    authority: r.authority,
    period: r.period,
    amountDue: Number(r.amountDue ?? 0),
    amountPaid: Number(r.amountPaid ?? 0),
    status: r.status,
    dueDate: r.dueDate ?? null,
    paidDate: r.paidDate ?? null,
    reference: r.reference ?? null,
    notes: r.notes ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function upsertStatutoryRemittance(
  organizationId: string,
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
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO statutory_remittances
      (organization_id, authority, period, amount_due, amount_paid, status,
       due_date, paid_date, reference, notes)
    VALUES
      (${organizationId}::uuid, ${input.authority}, ${input.period},
       ${input.amountDue ?? 0}::numeric, ${input.amountPaid ?? 0}::numeric,
       ${input.status ?? "PENDING"}::remittance_status,
       ${input.dueDate ?? null}::date, ${input.paidDate ?? null}::date,
       ${input.reference ?? null}, ${input.notes ?? null})
    ON CONFLICT (organization_id, authority, period) DO UPDATE SET
      amount_due = EXCLUDED.amount_due,
      amount_paid = EXCLUDED.amount_paid,
      status = EXCLUDED.status,
      due_date = EXCLUDED.due_date,
      paid_date = EXCLUDED.paid_date,
      reference = EXCLUDED.reference,
      notes = EXCLUDED.notes,
      updated_at = now()
    RETURNING id, organization_id AS "organizationId", authority, period,
              amount_due AS "amountDue", amount_paid AS "amountPaid", status,
              due_date AS "dueDate", paid_date AS "paidDate", reference, notes,
              created_at AS "createdAt", updated_at AS "updatedAt"
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    authority: r.authority,
    period: r.period,
    amountDue: Number(r.amountDue ?? 0),
    amountPaid: Number(r.amountPaid ?? 0),
    status: r.status,
    dueDate: r.dueDate ?? null,
    paidDate: r.paidDate ?? null,
    reference: r.reference ?? null,
    notes: r.notes ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

/* ---------- Salary slips ---------- */

export async function listSalarySlips(organizationId: string): Promise<SalarySlip[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT ss.id, ss.organization_id AS "organizationId", ss.staff_id AS "staffId",
           s.first_name || ' ' || s.last_name AS "staffName",
           ss.payroll_run_id AS "payrollRunId", ss.pay_period AS "payPeriod",
           ss.slip_number AS "slipNumber", ss.gross_pay AS "grossPay",
           ss.total_deductions AS "totalDeductions", ss.net_pay AS "netPay",
           ss.generated_at AS "generatedAt", ss.pdf_url AS "pdfUrl"
    FROM salary_slips ss
    LEFT JOIN staff s ON s.id = ss.staff_id
    WHERE ss.organization_id = ${organizationId}::uuid
    ORDER BY ss.pay_period DESC, s.first_name, s.last_name
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organizationId,
    staffId: r.staffId,
    staffName: r.staffName ?? null,
    payrollRunId: r.payrollRunId ?? null,
    payPeriod: r.payPeriod,
    slipNumber: r.slipNumber,
    grossPay: Number(r.grossPay ?? 0),
    totalDeductions: Number(r.totalDeductions ?? 0),
    netPay: Number(r.netPay ?? 0),
    generatedAt: r.generatedAt,
    pdfUrl: r.pdfUrl ?? null,
  }));
}

export async function generateSalarySlip(
  organizationId: string,
  payrollRunId: string,
  staffId: string,
): Promise<SalarySlip | null> {
  const sql = getSql();
  const lineRows = (await sql`
    SELECT pl.id, pl.payroll_run_id AS "payrollRunId", pl.staff_id AS "staffId",
           s.first_name || ' ' || s.last_name AS "staffName",
           pl.gross_pay AS "grossPay", pl.total_deductions AS "totalDeductions",
           pl.net_pay AS "netPay", pr.pay_period AS "payPeriod"
    FROM payroll_lines pl
    JOIN payroll_runs pr ON pr.id = pl.payroll_run_id
    LEFT JOIN staff s ON s.id = pl.staff_id
    WHERE pl.payroll_run_id = ${payrollRunId}::uuid
      AND pl.staff_id = ${staffId}::uuid
      AND pr.organization_id = ${organizationId}::uuid
  `) as any[];
  if (lineRows.length === 0) return null;
  const l = lineRows[0];
  const slipNumber = `DSL-${payrollRunId.slice(-8)}-${staffId.slice(-4)}`;

  const rows = (await sql`
    INSERT INTO salary_slips
      (organization_id, staff_id, payroll_run_id, pay_period, slip_number,
       gross_pay, total_deductions, net_pay)
    VALUES
      (${organizationId}::uuid, ${staffId}::uuid, ${payrollRunId}::uuid,
       ${l.payPeriod}, ${slipNumber}, ${l.grossPay}::numeric,
       ${l.totalDeductions}::numeric, ${l.netPay}::numeric)
    ON CONFLICT (staff_id, pay_period) DO UPDATE SET
      payroll_run_id = EXCLUDED.payroll_run_id,
      gross_pay = EXCLUDED.gross_pay,
      total_deductions = EXCLUDED.total_deductions,
      net_pay = EXCLUDED.net_pay,
      generated_at = now()
    RETURNING id, organization_id AS "organizationId", staff_id AS "staffId",
              payroll_run_id AS "payrollRunId", pay_period AS "payPeriod",
              slip_number AS "slipNumber", gross_pay AS "grossPay",
              total_deductions AS "totalDeductions", net_pay AS "netPay",
              generated_at AS "generatedAt", pdf_url AS "pdfUrl"
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    staffId: r.staffId,
    staffName: l.staffName ?? null,
    payrollRunId: r.payrollRunId ?? null,
    payPeriod: r.payPeriod,
    slipNumber: r.slipNumber,
    grossPay: Number(r.grossPay ?? 0),
    totalDeductions: Number(r.totalDeductions ?? 0),
    netPay: Number(r.netPay ?? 0),
    generatedAt: r.generatedAt,
    pdfUrl: r.pdfUrl ?? null,
  };
}
