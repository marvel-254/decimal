"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import {
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  Loader2,
  Phone,
  Plus,
  Smartphone,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { Progress } from "@/components/ui/Progress";
import { Input, Select } from "@/components/ui/Input";
import type { Transaction } from "@/services/financeService";
import { cn, formatKES } from "@/lib/utils";

const filters = ["All", "Completed", "Pending", "Failed"] as const;

const collectionByGrade = [
  { grade: "Grade 7", collected: 86, billed: "KES 0.9M" },
  { grade: "Grade 8", collected: 84, billed: "KES 1.1M" },
  { grade: "Grade 9", collected: 79, billed: "KES 1.0M" },
  { grade: "Grade 10", collected: 82, billed: "KES 1.2M" },
  { grade: "Grade 11", collected: 77, billed: "KES 1.1M" },
  { grade: "Grade 12", collected: 88, billed: "KES 0.9M" },
];

export function FinanceClient() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [data, setData] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<{ collected: number; pending: number; total: number; rate: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/finance");
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = await res.json();
        if (cancelled) return;
        if (Array.isArray(json.transactions)) setData(json.transactions);
        if (json.stats) setStats(json.stats);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load finance data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshTransactions = useCallback(async () => {
    try {
      const res = await fetch("/api/finance");
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json.transactions)) setData(json.transactions);
      if (json.stats) setStats(json.stats);
    } catch {
      // keep existing data on refresh failure
    }
  }, []);

  const [amount, setAmount] = useState("25000");
  const [phone, setPhone] = useState("+254 712 345 678");
  const [description, setDescription] = useState("Term 1 tuition — Jane Wanjiku");
  const [sending, setSending] = useState(false);
  const [stkSent, setStkSent] = useState(false);
  const [stkError, setStkError] = useState("");

  const filtered = useMemo(
    () => (filter === "All" ? data : data.filter((tx) => tx.status === filter)),
    [filter, data],
  );

  async function sendStkPush(e: React.FormEvent) {
    e.preventDefault();
    setStkError("");
    const numeric = Number(amount.replace(/[^0-9]/g, ""));
    if (!numeric || numeric < 1) {
      setStkError("Enter a valid amount greater than zero.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 9) {
      setStkError("Enter a valid M-Pesa phone number.");
      return;
    }
    setSending(true);
    setStkSent(false);
    try {
      const res = await fetch("/api/finance/stkpush", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: "00000000-0000-4000-8000-000000000801",
          studentName: "Brian Otieno",
          amount: numeric,
          description,
          phone: phone.replace(/[^0-9]/g, "").replace(/^0/, "254"),
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Request failed: ${res.status}`);
      }
      await res.json();
      setStkSent(true);
      refreshTransactions();
    } catch (err) {
      setStkError(err instanceof Error ? err.message : "Failed to send STK push");
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card><p className="p-6 text-sm text-muted">Loading finance data…</p></Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card><p className="p-6 text-sm text-pastel-text-red">{error}</p></Card>
      </div>
    );
  }

  return (
    <div className="space-y-16">
      <PageHeader
        title="Fees & Finance"
        description="Term fee structures, M-Pesa reconciliation, payments and arrears for Green Valley Academy."
        meta={
          <>
            <span>Term 1, 2026</span>
            <span className="h-1 w-1 rounded-sm bg-line" aria-hidden />
            <span>Billed KES 6.2M</span>
            <span className="h-1 w-1 rounded-sm bg-line" aria-hidden />
            <span>Collected KES 5.1M</span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm">
              <span className="flex h-3.5 w-3.5 items-center justify-center">
                <DownloadIcon />
              </span>
              Export statement
            </Button>
            <Button variant="secondary" size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Record payment
            </Button>
          </>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Collected this term"
          value={`KES ${(stats?.collected ?? 0).toLocaleString()}`}
          delta={`${stats?.rate ?? 0}% collected`}
          hint={`KES ${(stats?.total ?? 0).toLocaleString()} billed`}
          icon={<Wallet className="h-4 w-4" aria-hidden />}
        />
        <StatCard
          label="Outstanding balance"
          value={`KES ${((stats?.total ?? 0) - (stats?.collected ?? 0)).toLocaleString()}`}
          delta="Live"
          hint={`${stats?.pending ?? 0} pending / failed transactions`}
          icon={<Banknote className="h-4 w-4" aria-hidden />}
        />
        <StatCard
          label="M-Pesa today"
          value="KES 285,400"
          delta="+18%"
          hint="11 transactions reconciled"
          icon={<Smartphone className="h-4 w-4" aria-hidden />}
        />
        <StatCard
          label="Reminders sent"
          value="106"
          delta="8 pending"
          hint="Term 1 fee reminder campaign"
          icon={<Phone className="h-4 w-4" aria-hidden />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <Card>
          <CardHeader
            title="Collection by grade"
            description="Share of Term 1 fees collected per grade level."
            action={<Badge variant="info">On track</Badge>}
          />
          <CardContent className="space-y-4">
            {collectionByGrade.map((row) => (
              <div key={row.grade} className="grid grid-cols-[86px_1fr_86px] items-center gap-3">
                <span className="text-[13px] font-semibold text-charcoal">{row.grade}</span>
                <div className="flex items-center gap-3">
                  <Progress
                    value={row.collected}
                    tone={row.collected >= 85 ? "success" : row.collected >= 80 ? "primary" : "warning"}
                    className="flex-1"
                    label={`${row.grade} fee collection`}
                  />
                  <span className="w-9 text-right text-xs font-semibold tabular-nums text-ink">{row.collected}%</span>
                </div>
                <span className="text-right text-xs text-muted">{row.billed}</span>
              </div>
            ))}
          </CardContent>
          <CardFooter>
            <p className="text-xs text-muted">Grade 11 is furthest behind — 77% collected.</p>
            <button type="button" className="text-xs font-semibold text-primary hover:text-primary-dark">
              View arrears by grade
            </button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader
            title="M-Pesa STK Push"
            description="Prompt a guardian to pay directly from their phone."
            icon={<Smartphone className="h-4 w-4" aria-hidden />}
            action={<Badge variant="info">Daraja API</Badge>}
          />
          <form onSubmit={sendStkPush}>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Amount (KES)"
                  name="amount"
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="25000"
                  required
                />
                <Input
                  label="Guardian phone"
                  name="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+254 7XX XXX XXX"
                  required
                />
              </div>
              <Select
                label="Account / learner"
                name="learner"
                options={[
                  { label: "Jane Wanjiku · Grade 8A · Balance KES 0", value: "jane" },
                  { label: "Brian Otieno · Grade 8A · Balance KES 18,500", value: "brian" },
                  { label: "Kevin Mwangi · Grade 10 STEM · Balance KES 32,000", value: "kevin" },
                  { label: "Faith Achieng · Grade 10 Arts · Balance KES 12,000", value: "faith" },
                ]}
                defaultValue="brian"
              />
              <Input
                label="Description"
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              {stkError && (
                <p role="alert" className="text-xs font-medium text-pastel-text-red">{stkError}</p>
              )}
              {stkSent && (
                <div role="status" className="flex items-start gap-2.5 rounded-md border border-line bg-pastel-green px-4 py-3 text-sm text-pastel-text-green">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <div>
                    <p className="font-semibold text-ink">STK push sent</p>
                    <p className="mt-0.5 text-xs leading-5 text-charcoal">
                      {formatKES(Number(amount.replace(/[^0-9]/g, "")) || 0)} requested from {phone}. Waiting for the guardian to enter their M-Pesa PIN.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <p className="text-xs text-muted">Test till · Daraja sandbox</p>
              <Button type="submit" variant="primary" size="sm" disabled={sending}>
                {sending ? <Loader2 className="h-3.5 w-3.5" aria-hidden /> : <Phone className="h-3.5 w-3.5" aria-hidden />}
                {sending ? "Sending…" : "Send STK push"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader
          title="Recent payments"
          description="M-Pesa and bank transactions reconciled against learner accounts."
          action={
            <div className="flex flex-wrap gap-1 rounded-sm bg-surface p-0.5" role="tablist" aria-label="Filter payments">
              {filters.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={filter === item}
                  onClick={() => setFilter(item)}
                  className={cn(
                    "rounded-sm px-2.5 py-1 text-xs font-semibold transition-colors",
                    filter === item ? "bg-white text-ink" : "text-muted hover:text-charcoal",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="border-b border-line">
              <tr>
                <th scope="col" className="table-head">Learner</th>
                <th scope="col" className="table-head">Reference</th>
                <th scope="col" className="table-head">Method</th>
                <th scope="col" className="table-head">Date</th>
                <th scope="col" className="table-head text-right">Amount</th>
                <th scope="col" className="table-head text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((tx) => (
                <tr key={tx.id} className="hover:bg-surface">
                  <td className="table-cell">
                    <p className="font-semibold text-ink">{tx.student}</p>
                    <p className="text-xs text-muted">{tx.grade}</p>
                  </td>
                  <td className="table-cell font-mono text-xs text-muted">{tx.reference}</td>
                  <td className="table-cell">{tx.method}</td>
                  <td className="table-cell text-xs text-muted">{tx.date}</td>
                  <td className="table-cell text-right font-semibold tabular-nums">{formatKES(tx.amount)}</td>
                  <td className="table-cell text-right">
                    <Badge
                      variant={tx.status === "Completed" ? "info" : tx.status === "Pending" ? "warning" : "danger"}
                      dot
                    >
                      {tx.status}
                    </Badge>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted">
                    No {filter.toLowerCase()} transactions in this period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <CardFooter>
          <p className="inline-flex items-center gap-1.5 text-xs text-muted">
            <ArrowUpRight className="h-3.5 w-3.5 text-pastel-text-green" aria-hidden />
            Reconciliation auto-matches 96% of M-Pesa references.
          </p>
          <button type="button" className="text-xs font-semibold text-primary hover:text-primary-dark">
            View all transactions
          </button>
        </CardFooter>
      </Card>
    </div>
  );
}

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  );
}
