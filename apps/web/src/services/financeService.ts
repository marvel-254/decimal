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
