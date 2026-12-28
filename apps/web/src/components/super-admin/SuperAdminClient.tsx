"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  LogIn,
  Search,
  Server,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { Progress } from "@/components/ui/Progress";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

const schools = [
  { id: "sch1", name: "Green Valley Academy", county: "Nairobi", type: "Private", learners: 1176, staff: 68, plan: "School Pro", status: "Active", health: 98, lastSync: "Just now", admin: "Grace Mwangi" },
  { id: "sch2", name: "Riverside Junior School", county: "Kiambu", type: "Private", learners: 642, staff: 41, plan: "School Pro", status: "Active", health: 94, lastSync: "4 min ago", admin: "Peter Njuguna" },
  { id: "sch3", name: "Nyamira Girls Senior School", county: "Nyamira", type: "Public", learners: 1340, staff: 74, plan: "Public School", status: "Active", health: 91, lastSync: "12 min ago", admin: "Alice Nyaboke" },
  { id: "sch4", name: "Lakeview Junior Academy", county: "Kisumu", type: "Private", learners: 388, staff: 26, plan: "Starter", status: "Pending approval", health: 0, lastSync: "—", admin: "John Odhiambo" },
  { id: "sch5", name: "Mombasa Coast International", county: "Mombasa", type: "International", learners: 806, staff: 52, plan: "School Pro", status: "Active", health: 87, lastSync: "26 min ago", admin: "Fatma Ali" },
  { id: "sch6", name: "Eldoret Hills Secondary", county: "Uasin Gishu", type: "Public", learners: 964, staff: 58, plan: "Public School", status: "Trial", health: 89, lastSync: "1 hr ago", admin: "Kipchoge Rono" },
];

const pendingApprovals = [
  { name: "Lakeview Junior Academy", county: "Kisumu", submitted: "26 Dec 2026", contact: "John Odhiambo", learners: "~380" },
  { name: "St. Mary's Junior School", county: "Nakuru", submitted: "27 Dec 2026", contact: "Sister Mary Wanjiru", learners: "~520" },
];

const activity = [
  { time: "09:14", actor: "Grace Mwangi", action: "Published Term 1 closing day announcement at Green Valley Academy", tone: "text-primary" },
  { time: "08:52", actor: "System", action: "Nightly backup completed for 5 schools · 0 failures", tone: "text-emerald-700" },
  { time: "08:40", actor: "David Njoroge", action: "Approved Riverside Junior School M-Pesa integration", tone: "text-charcoal" },
  { time: "07:58", actor: "Grace Mwangi", action: "Generated Senior School STEM timetable draft (98% satisfaction)", tone: "text-charcoal" },
  { time: "07:30", actor: "System", action: "Daily digest delivered to 5 school principal accounts", tone: "text-emerald-700" },
  { time: "Yesterday", actor: "Peter Njuguna", action: "Exported fee collection statement for Term 1", tone: "text-charcoal" },
];

type Tab = "overview" | "schools" | "users" | "monitoring";
const tabs: Array<{ id: Tab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "schools", label: "Schools" },
  { id: "users", label: "Users" },
  { id: "monitoring", label: "Monitoring" },
];

export function SuperAdminClient() {
  const [tab, setTab] = useState<Tab>("overview");
  const [query, setQuery] = useState("");
  const [approvals, setApprovals] = useState(pendingApprovals);
  const [enteredSchool, setEnteredSchool] = useState<string | null>(null);

  const filteredSchools = schools.filter(
    (s) =>
      !query.trim() ||
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.county.toLowerCase().includes(query.toLowerCase()) ||
      s.admin.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Context banner when impersonating a school */}
      {enteredSchool && (
        <div className="flex flex-col gap-3 rounded-lg border border-violet-200 bg-violet-50 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-start gap-2.5 text-sm text-violet-950">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-700" aria-hidden />
            <div>
              <p className="font-semibold">Support context: {enteredSchool}</p>
              <p className="text-xs leading-5 text-violet-800">
                You are viewing as platform support. Every action taken in this school is recorded in the audit log.
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" className="self-start border-violet-200 text-violet-900 sm:self-center" onClick={() => setEnteredSchool(null)}>
            Exit school context
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted">Platform console · Decimal</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
            Platform overview
          </h1>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Schools, approvals, subscriptions and platform health across Kenya.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success" dot>All systems operational</Badge>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active schools" value="5" delta="+1" trend="up" hint="1 pending approval" icon={<Building2 className="h-4 w-4" aria-hidden />} />
        <StatCard label="Learners managed" value="5,316" delta="+4.2%" trend="up" hint="Across 5 active schools" icon={<Users className="h-4 w-4" aria-hidden />} />
        <StatCard label="Platform uptime" value="99.97%" hint="Last 30 days" icon={<Server className="h-4 w-4" aria-hidden />} />
        <StatCard label="Open support tickets" value="3" delta="-2" trend="up" hint="Median first response 18 min" icon={<Activity className="h-4 w-4" aria-hidden />} />
      </div>

      <div className="flex flex-wrap gap-1 border-b border-line" role="tablist" aria-label="Platform sections">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              "-mb-px inline-flex min-h-10 items-center border-b-2 px-3 text-sm font-semibold transition-colors",
              tab === item.id
                ? "border-primary text-primary"
                : "border-transparent text-muted hover:border-slate-300 hover:text-charcoal",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <Card>
              <CardHeader
                title="Schools needing attention"
                description="Approvals and health signals that need a platform decision."
                icon={<AlertTriangle className="h-4 w-4" aria-hidden />}
                action={<Badge variant="warning">{approvals.length} pending</Badge>}
              />
              <ul className="divide-y divide-line">
                {approvals.map((item) => (
                  <li key={item.name} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-ink">{item.name}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {item.county} · {item.learners} learners · Contact: {item.contact} · Submitted {item.submitted}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setApprovals((prev) => prev.filter((a) => a.name !== item.name))}
                      >
                        Review
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setApprovals((prev) => prev.filter((a) => a.name !== item.name))}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                        Approve
                      </Button>
                    </div>
                  </li>
                ))}
                {approvals.length === 0 && (
                  <li className="px-5 py-10 text-center">
                    <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" aria-hidden />
                    <p className="mt-2 text-sm font-semibold text-ink">No pending school approvals</p>
                    <p className="mt-0.5 text-xs text-muted">New registrations will appear here.</p>
                  </li>
                )}
              </ul>
            </Card>

            <Card>
              <CardHeader title="School health" description="Sync success and engagement across active schools." icon={<TrendingUp className="h-4 w-4" aria-hidden />} />
              <CardContent className="space-y-4">
                {schools
                  .filter((s) => s.status !== "Pending approval")
                  .map((school) => (
                    <div key={school.id}>
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="truncate font-medium text-charcoal">{school.name}</span>
                        <span className="inline-flex items-center gap-2 text-xs tabular-nums text-muted">
                          {school.health}%
                          <span className={cn("h-2 w-2 rounded-full", school.health >= 95 ? "bg-emerald-500" : school.health >= 90 ? "bg-primary" : "bg-amber-400")} aria-hidden />
                        </span>
                      </div>
                      <Progress value={school.health} tone={school.health >= 95 ? "success" : school.health >= 90 ? "primary" : "warning"} className="mt-1.5" label={`${school.name} health`} />
                    </div>
                  ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader title="Recent platform activity" description="Support and system events" icon={<Activity className="h-4 w-4" aria-hidden />} />
              <ul className="divide-y divide-line">
                {activity.map((item, i) => (
                  <li key={i} className="flex gap-3 px-5 py-3">
                    <span className="w-12 shrink-0 text-[11px] font-medium tabular-nums text-muted">{item.time}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] leading-5 text-charcoal">{item.action}</p>
                      <p className={cn("mt-0.5 text-[11px] font-medium", item.tone)}>{item.actor}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <CardHeader title="Plan distribution" description="Schools by subscription plan" icon={<Globe className="h-4 w-4" aria-hidden />} />
              <CardContent className="space-y-3 text-sm">
                {[
                  { plan: "School Pro", count: 3, share: 60, tone: "bg-primary" },
                  { plan: "Public School", count: 2, share: 30, tone: "bg-emerald-500" },
                  { plan: "Starter", count: 1, share: 10, tone: "bg-slate-300" },
                ].map((row) => (
                  <div key={row.plan}>
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-charcoal">{row.plan}</span>
                      <span className="text-xs tabular-nums text-muted">{row.count} school{row.count === 1 ? "" : "s"}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full ${row.tone}`} style={{ width: `${row.share}%` }} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {tab === "schools" && (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">All schools</h2>
              <p className="text-xs text-muted">{schools.length} registered organisations</p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search school, county or admin…"
                aria-label="Search schools"
                className="input-base pl-9"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <caption className="sr-only">Schools on the Decimal platform</caption>
              <thead className="border-b border-line bg-slate-50/70">
                <tr>
                  <th scope="col" className="table-head">School</th>
                  <th scope="col" className="table-head">County</th>
                  <th scope="col" className="table-head">Learners</th>
                  <th scope="col" className="table-head">Plan</th>
                  <th scope="col" className="table-head">Health</th>
                  <th scope="col" className="table-head">Status</th>
                  <th scope="col" className="table-head text-right">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredSchools.map((school) => (
                  <tr key={school.id} className="hover:bg-slate-50/60">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-ink text-[11px] font-bold text-white">
                          {school.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-ink">{school.name}</p>
                          <p className="text-[11px] text-muted">{school.type} · Admin: {school.admin}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell text-[13px] text-charcoal">{school.county}</td>
                    <td className="table-cell tabular-nums text-charcoal">{school.learners.toLocaleString()}</td>
                    <td className="table-cell text-[13px] text-charcoal">{school.plan}</td>
                    <td className="table-cell">
                      {school.health > 0 ? (
                        <div className="flex items-center gap-2">
                          <Progress value={school.health} tone={school.health >= 95 ? "success" : school.health >= 90 ? "primary" : "warning"} className="w-16" label={`${school.name} health`} />
                          <span className="text-xs font-semibold tabular-nums text-charcoal">{school.health}%</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
                    </td>
                    <td className="table-cell">
                      <Badge variant={school.status === "Active" ? "success" : school.status === "Trial" ? "info" : "warning"} dot>
                        {school.status}
                      </Badge>
                    </td>
                    <td className="table-cell text-right">
                      <button
                        type="button"
                        onClick={() => setEnteredSchool(school.name)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark"
                      >
                        <LogIn className="h-3.5 w-3.5" aria-hidden />
                        Enter
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredSchools.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-muted">
                      No schools match &ldquo;{query}&rdquo;.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <CardFooter>
            <p className="text-xs text-muted">Support access is time-boxed and fully audit-logged.</p>
            <span className="text-xs text-muted">Showing {filteredSchools.length} of {schools.length}</span>
          </CardFooter>
        </Card>
      )}

      {tab === "users" && (
        <Card className="overflow-hidden">
          <CardHeader title="Platform users" description="School administrators, support staff and platform roles." icon={<Users className="h-4 w-4" aria-hidden />} />
          <ul className="divide-y divide-line">
            {[
              { name: "Grace Mwangi", role: "Principal", school: "Green Valley Academy", status: "Active", last: "Today, 09:20" },
              { name: "Peter Njuguna", role: "Principal", school: "Riverside Junior School", status: "Active", last: "Today, 08:47" },
              { name: "Alice Nyaboke", role: "Principal", school: "Nyamira Girls Senior School", status: "Active", last: "Yesterday, 16:10" },
              { name: "Lilian Ochieng", role: "Bursar", school: "Green Valley Academy", status: "Active", last: "Today, 09:02" },
              { name: "John Odhiambo", role: "Applicant (Principal)", school: "Lakeview Junior Academy", status: "Pending approval", last: "26 Dec 2026" },
              { name: "David Njoroge", role: "Super Admin", school: "Decimal Platform", status: "Active", last: "Just now" },
            ].map((user) => (
              <li key={user.name} className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:gap-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar name={user.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-ink">{user.name}</p>
                    <p className="truncate text-[11px] text-muted">{user.role} · {user.school}</p>
                  </div>
                </div>
                <Badge variant={user.status === "Active" ? "success" : "warning"} dot>{user.status}</Badge>
                <span className="text-[11px] text-muted sm:w-32 sm:text-right">{user.last}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {tab === "monitoring" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader title="Service health" description="Core platform services" icon={<Server className="h-4 w-4" aria-hidden />} action={<Badge variant="success" dot>Operational</Badge>} />
            <CardContent className="space-y-3">
              {[
                { name: "Web application", uptime: "99.99%", latency: "128 ms" },
                { name: "Convex realtime backend", uptime: "99.98%", latency: "74 ms" },
                { name: "M-Pesa Daraja integration", uptime: "99.95%", latency: "310 ms" },
                { name: "SMS gateway", uptime: "99.91%", latency: "220 ms" },
                { name: "Offline sync service", uptime: "99.97%", latency: "96 ms" },
              ].map((svc) => (
                <div key={svc.name} className="flex items-center gap-3 rounded-lg border border-line px-3.5 py-2.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-hidden />
                  <span className="flex-1 text-[13px] font-medium text-charcoal">{svc.name}</span>
                  <span className="text-xs tabular-nums text-muted">p95 {svc.latency}</span>
                  <span className="w-14 text-right text-xs font-semibold tabular-nums text-emerald-700">{svc.uptime}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Audit log" description="Recent sensitive actions across schools" icon={<ShieldCheck className="h-4 w-4" aria-hidden />} />
            <ul className="divide-y divide-line">
              {[
                { who: "Grace Mwangi", what: "Published announcement to all parents", school: "Green Valley Academy", when: "09:14" },
                { who: "David Njoroge", what: "Approved M-Pesa integration", school: "Riverside Junior School", when: "08:40" },
                { who: "Lilian Ochieng", what: "Recorded manual fee payment KES 25,000", school: "Green Valley Academy", when: "08:22" },
                { who: "System", what: "Nightly encrypted backup completed", school: "All schools", when: "02:00" },
                { who: "Alice Nyaboke", what: "Adjusted Term 2 fee structure", school: "Nyamira Girls Senior School", when: "Yesterday" },
              ].map((row, i) => (
                <li key={i} className="flex gap-3 px-5 py-3">
                  <span className="w-16 shrink-0 text-[11px] font-medium text-muted">{row.when}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-5 text-charcoal">
                      <span className="font-semibold text-ink">{row.who}</span> — {row.what}
                    </p>
                    <p className="text-[11px] text-muted">{row.school}</p>
                  </div>
                </li>
              ))}
            </ul>
            <CardFooter>
              <p className="inline-flex items-center gap-1.5 text-xs text-muted">
                <Clock className="h-3.5 w-3.5" aria-hidden />
                Audit entries are immutable and retained for 7 years.
              </p>
            </CardFooter>
          </Card>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-white px-4 py-3">
        <p className="text-xs text-muted">
          Platform operators cannot see learner records unless a school support session is active.
        </p>
        <Button href="/settings" variant="ghost" size="sm">
          Platform settings
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Button>
      </div>
    </div>
  );
}
