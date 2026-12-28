import type { Metadata } from "next";
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Download,
  FileBarChart2,
  FileSpreadsheet,
  FileText,
  Printer,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";

export const metadata: Metadata = { title: "Reports" };

const quickReports = [
  { title: "Weekly principal brief", description: "Attendance, fees, admissions and timetable readiness in one page.", icon: FileBarChart2, format: "PDF", tone: "bg-primary-soft text-primary" },
  { title: "Kenya CBE report card", description: "Learning area mastery with EE / ME / AE / BE levels and next steps.", icon: FileText, format: "PDF · Bulk", tone: "bg-violet-50 text-violet-700" },
  { title: "Fee collection statement", description: "Billed, collected and outstanding per learner and grade.", icon: Wallet, format: "CSV · Excel", tone: "bg-emerald-50 text-emerald-700" },
  { title: "Enrolment & NEMIS return", description: "Learner counts by grade, gender, UPI and LAN completeness.", icon: Users, format: "CSV", tone: "bg-orange-50 text-orange-700" },
  { title: "Attendance summary", description: "Daily rate, chronic absence and guardian follow-up status.", icon: BarChart3, format: "PDF · CSV", tone: "bg-sky-50 text-sky-700" },
  { title: "Staff workload & TPAD", description: "Lesson allocation, gaps and appraisal completion by teacher.", icon: ShieldCheck, format: "PDF", tone: "bg-amber-50 text-amber-800" },
];

const reportCards = [
  { grade: "Grade 7A", learners: 40, ready: 40, status: "Complete" },
  { grade: "Grade 7B", learners: 39, ready: 39, status: "Complete" },
  { grade: "Grade 8A", learners: 40, ready: 38, status: "In progress" },
  { grade: "Grade 8B", learners: 39, ready: 34, status: "In progress" },
  { grade: "Grade 9A", learners: 42, ready: 21, status: "Awaiting marks" },
  { grade: "Grade 9B", learners: 41, ready: 41, status: "Complete" },
  { grade: "Grade 10 STEM", learners: 36, ready: 30, status: "In progress" },
  { grade: "Grade 12 STEM", learners: 31, ready: 31, status: "Complete" },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Principal briefs, CBE report cards, fee statements and statutory returns — ready to export."
        meta={
          <>
            <span>Term 1, 2026</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden />
            <span>Updated 5 min ago</span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm">
              <Printer className="h-3.5 w-3.5" aria-hidden />
              Print brief
            </Button>
            <Button variant="accent" size="sm">
              <Download className="h-3.5 w-3.5" aria-hidden />
              Export all
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Report cards ready" value="274 / 308" delta="+42" trend="up" hint="8 of 10 streams on track" icon={<FileText className="h-4 w-4" aria-hidden />} />
        <StatCard label="Attendance rate" value="94.2%" delta="+1.8%" trend="up" hint="Week 7 average" icon={<BarChart3 className="h-4 w-4" aria-hidden />} />
        <StatCard label="Fee collection" value="82%" delta="+6.4%" trend="up" hint="KES 5.1M of KES 6.2M billed" icon={<Wallet className="h-4 w-4" aria-hidden />} />
        <StatCard label="Statutory returns" value="3 / 4" hint="NEMIS return due 15 Jan" icon={<ShieldCheck className="h-4 w-4" aria-hidden />} />
      </div>

      {/* Weekly brief */}
      <Card className="overflow-hidden">
        <div className="border-b border-line bg-orange-50/50 px-5 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-[0.06em] text-charcoal">This week&apos;s brief</h2>
            <Badge variant="accent">Week 7 · Term 1, 2026</Badge>
          </div>
        </div>
        <CardContent className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <p className="text-sm leading-6 text-slate-600">
              Attendance held at <span className="font-semibold text-ink">94.2%</span> this week, up 1.8
              points. Fee collection reached <span className="font-semibold text-ink">82%</span> after
              the M-Pesa reminder campaign. Three admission applications and the Senior School STEM
              timetable draft need your decision before closing day.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: "Top risk", value: "12 learners", detail: "chronic absence follow-up" },
                { label: "Biggest win", value: "KES 412K", detail: "collected since Monday" },
                { label: "Needs decision", value: "4 items", detail: "3 admissions · 1 timetable" },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-line bg-slate-50/70 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">{item.label}</p>
                  <p className="mt-1 text-lg font-bold tracking-tight text-ink">{item.value}</p>
                  <p className="text-xs text-muted">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-line bg-slate-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">Recipients</p>
            <ul className="mt-3 space-y-2 text-sm">
              {["Board of Management", "County Director of Education", "Parent association"].map((r) => (
                <li key={r} className="flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />
                  <span className="text-charcoal">{r}</span>
                </li>
              ))}
            </ul>
            <Button href="/reports" variant="primary" size="sm" className="mt-4 w-full">
              <Download className="h-3.5 w-3.5" aria-hidden />
              Download PDF brief
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick reports */}
      <section aria-labelledby="quick-reports">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 id="quick-reports" className="text-lg font-bold tracking-tight text-ink">Quick reports</h2>
            <p className="mt-0.5 text-sm text-muted">Choose a report to preview or export.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickReports.map((report) => (
            <article key={report.title} className="card group flex flex-col p-5 transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${report.tone}`}>
                  <report.icon className="h-5 w-5" aria-hidden />
                </span>
                <Badge variant="neutral">{report.format}</Badge>
              </div>
              <h3 className="mt-4 text-[15px] font-semibold text-ink">{report.title}</h3>
              <p className="mt-1.5 flex-1 text-[13px] leading-5 text-slate-600">{report.description}</p>
              <div className="mt-4 flex items-center gap-2">
                <Button variant="secondary" size="sm" className="flex-1">
                  <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden />
                  Export
                </Button>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-400 transition-colors group-hover:bg-slate-100 group-hover:text-ink">
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Report card readiness */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Report card readiness"
          description="Term 1 CBE report cards by class."
          icon={<FileText className="h-4 w-4" aria-hidden />}
          action={
            <Button variant="secondary" size="sm">
              <Printer className="h-3.5 w-3.5" aria-hidden />
              Print all ready
            </Button>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <caption className="sr-only">Report card readiness by class</caption>
            <thead className="border-b border-line bg-slate-50/70">
              <tr>
                <th scope="col" className="table-head">Class</th>
                <th scope="col" className="table-head">Learners</th>
                <th scope="col" className="table-head">Ready</th>
                <th scope="col" className="table-head">Completion</th>
                <th scope="col" className="table-head">Status</th>
                <th scope="col" className="table-head text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {reportCards.map((row) => {
                const rate = Math.round((row.ready / row.learners) * 100);
                return (
                  <tr key={row.grade} className="hover:bg-slate-50/60">
                    <td className="table-cell font-semibold text-ink">{row.grade}</td>
                    <td className="table-cell tabular-nums text-charcoal">{row.learners}</td>
                    <td className="table-cell tabular-nums text-charcoal">{row.ready}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${rate === 100 ? "bg-emerald-500" : rate >= 80 ? "bg-primary" : "bg-amber-400"}`}
                            style={{ width: `${rate}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold tabular-nums text-charcoal">{rate}%</span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <Badge variant={row.status === "Complete" ? "success" : row.status === "In progress" ? "info" : "warning"} dot>
                        {row.status}
                      </Badge>
                    </td>
                    <td className="table-cell text-right">
                      <button
                        type="button"
                        className="text-xs font-semibold text-primary hover:text-primary-dark disabled:cursor-not-allowed disabled:text-slate-400"
                        disabled={row.ready === 0}
                      >
                        {row.status === "Complete" ? "Download PDF" : "View progress"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <CardFooter>
          <p className="text-xs text-muted">Report cards include learning area mastery, co-curricular notes and next steps.</p>
          <Badge variant="success" dot>274 ready</Badge>
        </CardFooter>
      </Card>
    </div>
  );
}
