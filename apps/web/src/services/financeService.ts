import { db, query } from "@/lib/db";

export interface Transaction {
  id: string;
  student: string;
  grade: string;
  amount: number;
  date: string;
  method: string;
  status: string;
  reference: string;
}

export interface FeeStructure {
  id: string;
  name: string;
  grade: string;
  term: string;
  amount: number;
  currency: string;
  active: boolean;
}

/**
 * List fee structures for an org from the shared service.
 */
export async function getFeeStructures(orgId: string): Promise<FeeStructure[]> {
  const rows = await query<any>`
    SELECT id, name, grade, term, amount::text AS amount, currency, active
    FROM fee_structures
    WHERE organization_id = ${orgId}
      AND active = true
    ORDER BY grade, term, name
  `;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    grade: r.grade,
    term: r.term,
    amount: Number(r.amount) || 0,
    currency: r.currency ?? "KES",
    active: r.active,
  }));
}

export interface Invoice {
  id: string;
  studentId: string;
  studentName: string | null;
  grade: string | null;
  term: string | null;
  amount: number;
  status: string;
  reference: string | null;
  dueDate: string | null;
}

/**
 * List invoices for an org (with optional student/status filter).
 */
export async function getInvoices(orgId: string, status?: string): Promise<Invoice[]> {
  const rows = await query<any>`
    SELECT id, student_id, student_name, grade, term, amount::text AS amount,
           status, reference, due_date
    FROM invoices
    WHERE organization_id = ${orgId}
    ${status && status !== "All" ? db.unsafe(`AND status = ${status}`) : db.unsafe("")}
    ORDER BY created_at DESC
    LIMIT 300
  `;
  return rows.map((r) => ({
    id: r.id,
    studentId: r.student_id,
    studentName: r.student_name ?? null,
    grade: r.grade ?? null,
    term: r.term ?? null,
    amount: Number(r.amount) || 0,
    status: r.status,
    reference: r.reference ?? null,
    dueDate: r.due_date ?? null,
  }));
}
export async function getTransactions(
  orgId: string,
  status?: string,
): Promise<{ transactions: Transaction[] }> {
  const rows = await query<Transaction>`
    SELECT id,
           COALESCE(student_name, 'Unknown') AS student,
           COALESCE(grade, '') AS grade,
           amount::text AS amount,
           TO_CHAR(created_at, 'DD Mon, HH24:MI') AS date,
           COALESCE(method, 'Cash') AS method,
           status::text AS status,
           COALESCE(reference, transaction_id) AS reference
      FROM payment_transactions
     WHERE organization_id = ${orgId}
     ${status && status !== "All" ? db.unsafe(`AND status = ${status}`) : db.unsafe("")}
     ORDER BY created_at DESC
     LIMIT 200
  `;
  return { transactions: rows };
}

export async function getFeeStats(orgId: string) {
  const rows = await query<{
    collected: string;
    pending: number;
    total: string;
  }>`
    SELECT
      COALESCE(SUM(amount) FILTER (WHERE status = 'COMPLETED'), 0)::text AS collected,
      COUNT(*) FILTER (WHERE status IN ('PENDING', 'FAILED'))::int AS pending,
      COALESCE(SUM(amount), 0)::text AS total
    FROM payment_transactions
    WHERE organization_id = ${orgId}
  `;
  const r = rows[0] ?? { collected: "0", pending: 0, total: "0" };
  const collected = Number(r.collected) || 0;
  const total = Number(r.total) || 0;
  return {
    collected,
    pending: r.pending,
    total,
    rate: total > 0 ? Math.round((collected / total) * 1000) / 10 : 0,
  };
}
