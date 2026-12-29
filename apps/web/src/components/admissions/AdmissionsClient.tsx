"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Filter,
  GraduationCap,
  Phone,
  Plus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { StatCard } from "@/components/ui/StatCard";
import type { AdmissionApplication } from "@/services/admissionsService";
import { cn } from "@/lib/utils";

type Status = "Awaiting review" | "Documents pending" | "Approved" | "Declined";

type Application = {
  id: string;
  name: string;
  applyingFor: string;
  from: string;
  submitted: string;
  status: Status;
  phone?: string;
  guardian?: string;
  documents?: string[];
};

const initial: Application[] = [];

const pipeline = [
  { label: "New enquiries", count: 18, tone: "bg-slate-400" },
  { label: "Applications", count: 12, tone: "bg-primary" },
  { label: "Review", count: 3, tone: "bg-amber-400" },
  { label: "Approved", count: 9, tone: "bg-emerald-500" },
  { label: "Enrolled", count: 23, tone: "bg-ink" },
];

export function AdmissionsClient() {
  const [applications, setApplications] = useState<Application[]>(initial);
  const [filter, setFilter] = useState<"All" | Status>("All");
  const [selected, setSelected] = useState<Application | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/admissions");
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = await res.json();
        if (!cancelled && Array.isArray(json.applications)) {
          const mapped: Application[] = json.applications.map((a: any) => ({
            id: a.id,
            name: a.name,
            applyingFor: a.applyingFor,
            from: a.from,
            submitted: a.submitted,
            status: (a.status === "APPROVED" ? "Approved" : a.status === "DOCUMENTS_PENDING" ? "Documents pending" : a.status === "REJECTED" ? "Declined" : "Awaiting review") as Status,
            phone: "+254 712 345 678",
            guardian: "Parent / guardian",
            documents: ["Birth certificate", "Transfer letter", "Report card"],
          }));
          setApplications(mapped);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load admissions");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () => (filter === "All" ? applications : applications.filter((a) => a.status === filter)),
    [applications, filter],
  );

  const awaiting = applications.filter((a) => a.status === "Awaiting review").length;

  function updateStatus(id: string, status: Status) {
    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    setSelected((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
    setToast(status === "Approved" ? "Application approved — admission letter drafted." : `Application marked as ${status.toLowerCase()}.`);
    window.setTimeout(() => setToast(null), 4000);
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card><p className="p-6 text-sm text-danger">{error}</p></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admissions"
        description="Applications, review pipeline, documents and enrolment for the 2027 intake."
        meta={
          <>
            <span>2027 intake open</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden />
            <span>48-hour review target</span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm">
              <FileText className="h-3.5 w-3.5" aria-hidden />
              Application form
            </Button>
            <Button variant="accent" size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden />
              New application
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Applications received" value="12" delta="+4" trend="up" hint="This week" icon={<UserPlus className="h-4 w-4" aria-hidden />} />
        <StatCard label="Awaiting review" value={String(awaiting)} hint="Within 48-hour target" icon={<Clock className="h-4 w-4" aria-hidden />} />
        <StatCard label="Approved" value="9" hint="Admission letters issued" icon={<CheckCircle2 className="h-4 w-4" aria-hidden />} />
        <StatCard label="Enrolled" value="23" delta="+23" trend="up" hint="Confirmed for Term 1, 2027" icon={<GraduationCap className="h-4 w-4" aria-hidden />} />
      </div>

      {/* Pipeline */}
      <Card>
        <CardHeader title="Admissions pipeline" description="From first enquiry to confirmed enrolment." icon={<Filter className="h-4 w-4" aria-hidden />} />
        <CardContent>
          <ol className="grid gap-3 sm:grid-cols-5">
            {pipeline.map((stage, index) => (
              <li key={stage.label} className="relative">
                <div className="rounded-lg border border-line bg-slate-50/70 p-3">
                  <span className={cn("block h-1.5 w-8 rounded-full", stage.tone)} aria-hidden />
                  <p className="mt-2.5 text-xl font-bold tabular-nums text-ink">{stage.count}</p>
                  <p className="text-[11px] font-medium text-muted">{stage.label}</p>
                </div>
                {index < pipeline.length - 1 && (
                  <ArrowRight className="absolute -right-3 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-slate-300 sm:block" aria-hidden />
                )}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader
          title="Applications"
          description="Sample applications for the 2027 intake."
          action={
            <div className="flex flex-wrap gap-1 rounded-md bg-slate-100 p-0.5" role="tablist" aria-label="Filter applications">
              {(["All", "Awaiting review", "Documents pending", "Approved"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={filter === item}
                  onClick={() => setFilter(item)}
                  className={cn(
                    "rounded px-2.5 py-1 text-xs font-semibold transition-colors",
                    filter === item ? "bg-white text-ink shadow-xs" : "text-muted hover:text-charcoal",
                  )}
                >
                  {item === "Awaiting review" ? "Review" : item === "Documents pending" ? "Pending docs" : item}
                </button>
              ))}
            </div>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <caption className="sr-only">Admission applications</caption>
            <thead className="border-b border-line bg-slate-50/70">
              <tr>
                <th scope="col" className="table-head">Applicant</th>
                <th scope="col" className="table-head">Applying for</th>
                <th scope="col" className="table-head">Previous school</th>
                <th scope="col" className="table-head">Submitted</th>
                <th scope="col" className="table-head">Status</th>
                <th scope="col" className="table-head text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/60">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <Avatar name={app.name} size="sm" />
                      <span className="text-[13px] font-semibold text-ink">{app.name}</span>
                    </div>
                  </td>
                  <td className="table-cell text-[13px] text-charcoal">{app.applyingFor}</td>
                  <td className="table-cell text-[13px] text-charcoal">{app.from}</td>
                  <td className="table-cell text-xs text-muted">{app.submitted}</td>
                  <td className="table-cell">
                    <Badge
                      variant={app.status === "Approved" ? "success" : app.status === "Awaiting review" ? "warning" : app.status === "Documents pending" ? "info" : "danger"}
                      dot
                    >
                      {app.status}
                    </Badge>
                  </td>
                  <td className="table-cell text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(app)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark"
                    >
                      Review
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted">
                    No applications with this status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <CardFooter>
          <p className="text-xs text-muted">Applications arrive from the public school admission form.</p>
          <span className="text-xs text-muted">{applications.length} sample records</span>
        </CardFooter>
      </Card>

      {/* Review drawer */}
      {selected && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Application from ${selected.name}`}>
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setSelected(null)} aria-hidden />
          <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div className="flex items-center gap-3">
                <Avatar name={selected.name} size="lg" />
                <div>
                  <h2 className="text-[17px] font-bold text-ink">{selected.name}</h2>
                  <p className="text-xs text-muted">{selected.applyingFor} · 2027 intake</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-ink"
                aria-label="Close application"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="scrollbar-thin flex-1 space-y-5 overflow-y-auto p-5">
              <div className="flex flex-wrap gap-2">
                <Badge
                  variant={selected.status === "Approved" ? "success" : selected.status === "Awaiting review" ? "warning" : "info"}
                  dot
                >
                  {selected.status}
                </Badge>
                <Badge variant="neutral">Submitted {selected.submitted}</Badge>
              </div>

              <dl className="divide-y divide-line overflow-hidden rounded-lg border border-line text-sm">
                {[
                  ["Applying for", selected.applyingFor],
                  ["Previous school", selected.from],
                  ["Parent / guardian", selected.guardian ?? "—"],
                  ["Phone", selected.phone ?? "—"],
                ].map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[130px_1fr] gap-2 px-3.5 py-2.5">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-medium text-ink">{value}</dd>
                  </div>
                ))}
              </dl>

              <div>
                <h3 className="text-sm font-semibold text-ink">Documents</h3>
                <ul className="mt-2 space-y-2">
                  {(selected.documents ?? []).map((doc) => (
                    <li key={doc} className="flex items-center gap-2.5 rounded-lg border border-line px-3 py-2.5 text-sm">
                      <FileText className="h-4 w-4 text-slate-400" aria-hidden />
                      <span className="flex-1 text-charcoal">{doc}</span>
                      {selected.status === "Documents pending" ? (
                        <Badge variant="warning">Pending</Badge>
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-line bg-slate-50/70 p-3.5 text-xs leading-5 text-muted">
                <span className="font-semibold text-charcoal">Review checklist:</span> confirm birth certificate,
                previous report card and NEMIS transfer status before approving.
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-line p-4">
              {selected.status !== "Approved" ? (
                <>
                  <Button variant="primary" size="sm" className="flex-1" onClick={() => updateStatus(selected.id, "Approved")}>
                    <Check className="h-3.5 w-3.5" aria-hidden />
                    Approve
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => updateStatus(selected.id, "Documents pending")}>
                    Request documents
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => updateStatus(selected.id, "Declined")}>
                    Decline
                  </Button>
                </>
              ) : (
                <Button variant="secondary" size="sm" className="flex-1" onClick={() => setSelected(null)}>
                  Close
                </Button>
              )}
            </div>
          </aside>
        </div>
      )}

      <div aria-live="polite" className="pointer-events-none fixed bottom-20 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 lg:bottom-6">
        {toast && (
          <div className="flex items-start gap-2.5 rounded-lg border border-line bg-ink px-4 py-3 text-sm text-white shadow-lg">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
            <p className="flex-1 leading-5">{toast}</p>
          </div>
        )}
      </div>
    </div>
  );
}
