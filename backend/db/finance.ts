/**
 * Finance & fee management service backed by Neon Postgres.
 *
 * Tables: fee_structures, invoices, payment_transactions,
 * payment_webhook_events (see migrations 005 and 001).
 *
 * Real STK pushes go through the Daraja client (`lib/mpesa`). When credentials
 * are absent the push is simulated and recorded as a PENDING payment with a
 * synthetic checkout id, which the callback endpoint later reconciles.
 */
import { getSql } from "./client";
import { mpesa, type StkPushRequest, type StkPushResponse } from "../lib/mpesa";

export interface FeeStructure {
  id: string;
  organizationId: string;
  name: string;
  grade: string;
  term: string;
  amount: number;
  currency: string;
  active: boolean;
  comments: string | null;
}

export interface Invoice {
  id: string;
  organizationId: string;
  studentId: string;
  studentName: string | null;
  feeStructureId: string | null;
  grade: string | null;
  term: string | null;
  amount: number;
  status: string;
  reference: string | null;
  dueDate: string | null;
  notes: string | null;
}

export interface FeeStats {
  billed: number;
  collected: number;
  pending: number;
  failed: number;
  rate: number;
}

const toNumber = (v: unknown): number => (typeof v === "string" ? Number(v) : Number(v ?? 0));

export async function listFeeStructures(organizationId: string): Promise<FeeStructure[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, name, grade, term, amount, currency, active, comments
    FROM fee_structures
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY grade, term, name
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    name: r.name,
    grade: r.grade,
    term: r.term,
    amount: toNumber(r.amount),
    currency: r.currency,
    active: r.active,
    comments: r.comments ?? null,
  }));
}

export async function listInvoices(
  organizationId: string,
  options: { studentId?: string; status?: string } = {},
): Promise<Invoice[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, student_id, student_name, fee_structure_id,
           grade, term, amount, status, reference, due_date, notes
    FROM invoices
    WHERE organization_id = ${organizationId}::uuid
      ${options.studentId ? sql`AND student_id = ${options.studentId}::uuid` : sql``}
      ${options.status && options.status !== "All" ? sql`AND status = ${options.status}::payment_status` : sql``}
    ORDER BY created_at DESC
    LIMIT 500
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    studentId: r.student_id,
    studentName: r.student_name ?? null,
    feeStructureId: r.fee_structure_id ?? null,
    grade: r.grade ?? null,
    term: r.term ?? null,
    amount: toNumber(r.amount),
    status: r.status,
    reference: r.reference ?? null,
    dueDate: r.due_date ? String(r.due_date) : null,
    notes: r.notes ?? null,
  }));
}

export async function getFeeStats(organizationId: string): Promise<FeeStats> {
  const sql = getSql();
  const rows = (await sql`
    SELECT
      COALESCE(SUM(amount) FILTER (WHERE status = 'PENDING'), 0)::text AS pending_amount,
      COALESCE(SUM(amount) FILTER (WHERE status = 'COMPLETED'), 0)::text AS collected,
      COUNT(*) FILTER (WHERE status = 'PENDING')::int AS pending_count,
      COUNT(*) FILTER (WHERE status = 'FAILED')::int AS failed_count,
      COALESCE(SUM(amount), 0)::text AS total
    FROM invoices
    WHERE organization_id = ${organizationId}::uuid
  `) as any[];
  const row = rows[0] ?? { pending_amount: "0", collected: "0", pending_count: 0, failed_count: 0, total: "0" };
  const collected = toNumber(row.collected);
  const total = toNumber(row.total);
  const pending = toNumber(row.pending_amount);
  return {
    billed: total,
    collected,
    pending,
    failed: row.failed_count ?? 0,
    rate: total > 0 ? Math.round((collected / total) * 1000) / 10 : 0,
  };
}

/** Queue an invoice for a student and optionally send an M-Pesa STK push. */
export async function requestPayment(
  organizationId: string,
  input: {
    studentId: string;
    studentName?: string;
    feeStructureId?: string;
    amount: number;
    description: string;
    phone: string;
    reference?: string;
    dueDate?: string;
    notes?: string;
  },
): Promise<Invoice & { stk?: StkPushResponse; status: string }> {
  const sql = getSql();

  // Create the invoice row first.
  const ref = input.reference ?? `DEC-${Date.now().toString(36).toUpperCase()}`;
  const invoiceRows = (await sql`
    INSERT INTO invoices (
      organization_id, student_id, student_name, fee_structure_id, amount,
      status, reference, due_date, notes
    ) VALUES (
      ${organizationId}::uuid,
      ${input.studentId}::uuid,
      ${input.studentName ?? null},
      ${input.feeStructureId ?? null}::uuid,
      ${input.amount}::numeric,
      'PENDING',
      ${ref},
      ${input.dueDate ?? null}::date,
      ${input.notes ?? null}
    )
    RETURNING id, organization_id, student_id, student_name, fee_structure_id,
              grade, term, amount, status, reference, due_date, notes
  `) as any[];
  if (invoiceRows.length === 0) throw new Error("Invoice creation returned no rows");
  const inv = invoiceRows[0];

  // Send the STK push (or simulate when Daraja is not configured).
  let stk;
  try {
    stk = await mpesa.stkPush({
      phone: input.phone,
      amount: input.amount,
      accountReference: ref,
      transactionDesc: input.description,
      merchantRequestId: ref,
    });
  } catch (error) {
    stk = {
      merchantRequestId: ref,
      checkoutRequestId: `ERR-${Date.now()}`,
      responseCode: "1",
      responseDescription: "Send failed",
      customerMessage: error instanceof Error ? error.message : String(error),
      simulated: false,
    };
  }

  // Record the payment transaction against the invoice.
  await sql`
    INSERT INTO payment_transactions (
      organization_id, transaction_id, amount, status, description, student_id, method, reference,
      student_name, grade, invoice_id, checkout_request_id, merchant_request_id
    ) VALUES (
      ${organizationId}::uuid,
      ${ref},
      ${input.amount}::numeric,
      'PENDING',
      ${input.description},
      ${input.studentId}::uuid,
      'M-Pesa STK',
      ${ref},
      ${input.studentName ?? null},
      ${inv.grade ?? null},
      ${inv.id}::uuid,
      ${stk.checkoutRequestId},
      ${stk.merchantRequestId}
    )
  `;

  return { ...inv, amount: toNumber(inv.amount), stk, status: "PENDING" };
}

/** Reconcile a Daraja callback against a checkout request and update status. */
export async function handleCallback(
  organizationId: string | null,
  payload: {
    CheckoutRequestID?: string;
    ResultCode?: number;
    ResultDesc?: string;
    Amount?: number;
    MpesaTransactionID?: string;
    TransactionType?: string;
  },
): Promise<{ updated: boolean; invoiceId?: string; status?: string }> {
  const sql = getSql();
  if (!payload?.CheckoutRequestID) return { updated: false };

  const status = payload.ResultCode === 0 ? "COMPLETED" : "FAILED";
  const rows = (await sql`
    SELECT id, invoice_id FROM payment_transactions
    WHERE checkout_request_id = ${payload.CheckoutRequestID}
    LIMIT 1
  `) as any[];

  if (rows.length === 0) {
    await sql`
      INSERT INTO payment_webhook_events (organization_id, source, transaction_id, event_type, payload)
      VALUES (${organizationId}::uuid, 'Daraja', ${payload.MpesaTransactionID ?? null}, 'STK_CALLBACK', ${JSON.stringify(payload)}::jsonb)
    `;
    return { updated: false };
  }

  const txn = rows[0];
  const invoiceId = txn.invoice_id ?? null;

  if (invoiceId) {
    await sql`
      UPDATE invoices SET status = ${status}::payment_status, updated_at = now()
      WHERE id = ${invoiceId}::uuid
    `;
  }

  await sql`
    UPDATE payment_transactions
    SET status = ${status}::payment_status, paid_at = ${status === "COMPLETED" ? "now()" : "NULL"},
        reference = ${payload.MpesaTransactionID ?? null}
    WHERE id = ${txn.id}
  `;

  await sql`
    INSERT INTO payment_webhook_events (organization_id, source, transaction_id, event_type, payload)
    VALUES (${organizationId}::uuid, 'Daraja', ${payload.MpesaTransactionID ?? null}, 'STK_CALLBACK', ${JSON.stringify(payload)}::jsonb)
    ON CONFLICT DO NOTHING
  `;

  return { updated: true, invoiceId, status };
}
