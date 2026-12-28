import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  MessageSquare,
  Plus,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { Progress } from "@/components/ui/Progress";
import { TrendChart } from "@/components/dashboard/TrendChart";
import {
  announcements,
  attentionItems,
  attendanceTrend,
  classRegister,
  feeTrend,
  todayStats,
  transactions,
} from "@/data/mock";
import { formatKES } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const severityStyles: Record<string, { stripe: string; badge: "danger" | "warning" | "info" | "accent" | "neutral"; label: string }> = {
  critical: { stripe: "border-l-red-600", badge: "danger", label: "Critical" },
  high: { stripe: "border-l-orange-500", badge: "accent", label: "High" },
  medium: { stripe: "border-l-amber-400", badge: "warning", label: "Medium" },
  low: { stripe: "border-l-blue-400", badge: "info", label: "Low" },
};

const statIcons = [CalendarCheck, Users, Wallet, Users];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Good morning, Grace"
        description="Here is what needs your attention across Green Valley Academy today."
        meta={
          <>
            <span>Saturday, 27 December 2026</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden />
            <span>Term 1, 2026 · Week 7</span>
          </>
        }
        actions={
          <>
            <Button href="/reports" variant="secondary" size="sm">
              <Download className="h-4 w-4" aria-hidden />
              Export summary
            </Button>
            <Button href="/timetable" variant="primary" size="sm">
              <Sparkles className="h-4 w-4" aria-hidden />
              Timetable workspace
            </Button>
          </>
        }
      />

      {/* Needs attention */}
      <section className="card overflow-hidden" aria-labelledby="attention-heading">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-orange-50/50 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <h2 id="attention-heading" className="text-sm font-bold uppercase tracking-[0.06em] text-charcoal">
              Needs your attention
            </h2>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-white">
              {attentionItems.length}
            </span>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs text-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            Updated 5 minutes ago
          </p>
        </div>
        <ul className="divide-y divide-line">
          {attentionItems.map((item, index) => {
            const style = severityStyles[item.severity];
            return (
              <li
                key={item.id}
                className={`flex flex-col gap-3 border-l-4 px-5 py-4 sm:flex-row sm:items-center sm:gap-5 ${style.stripe}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={style.badge} dot>
                      {style.label}
                    </Badge>
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                  </div>
                  <p className="mt-1.5 text-sm leading-6 text-slate-600">{item.detail}</p>
                  <p className="mt-1 text-xs text-muted">{item.meta}</p>
                </div>
                <Button
                  href={item.href}
                  variant={index === 0 ? "primary" : "secondary"}
                  size="sm"
                  className="self-start sm:self-center"
                >
                  {item.action}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Button>
              </li>
            );
          })}
        </ul>
        <CardFooter className="bg-white">
          <p className="inline-flex items-center gap-1.5 text-xs text-muted">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
            All other school operations are on track.
          </p>
          <Link href="/reports" className="text-xs font-semibold text-primary hover:text-primary-dark">
            View weekly brief
          </Link>
        </CardFooter>
      </section>

      {/* Today overview */}
      <section aria-label="Today's school overview">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {todayStats.map((stat, index) => {
            const Icon = statIcons[index];
            return (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                delta={stat.delta}
                trend={stat.trend}
                hint={stat.hint}
                href={stat.href}
                icon={<Icon className="h-4 w-4" aria-hidden />}
              />
            );
          })}
        </div>
      </section>

      {/* Performance + right rail */}
      <div className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <Card>
          <CardHeader
            title="School performance"
            description="Attendance and fee collection over the last seven weeks."
            action={
              <Badge variant="success" dot>
                Trending up
              </Badge>
            }
          />
          <CardContent className="grid gap-8 sm:grid-cols-2">
            <div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs font-medium text-muted">Student attendance</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-ink">94.2%</p>
                </div>
                <p className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-700">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  +1.8% vs last week
                </p>
              </div>
              <TrendChart data={attendanceTrend} tone="success" className="mt-5" />
            </div>
            <div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs font-medium text-muted">Fee collection</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-ink">82%</p>
                </div>
                <p className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-700">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  +6.4% vs last week
                </p>
              </div>
              <TrendChart data={feeTrend} tone="primary" className="mt-5" />
            </div>
          </CardContent>
          <CardFooter>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted">
              <span><span className="font-semibold text-charcoal">Karibu:</span> 1,108 of 1,176 learners present today</span>
              <span><span className="font-semibold text-charcoal">Collected:</span> KES 5.1M of KES 6.2M billed</span>
            </div>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Timetable draft"
              description="Senior School · STEM pathway"
              icon={<CalendarDays className="h-4 w-4" aria-hidden />}
              action={<Badge variant="success">98% ready</Badge>}
            />
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-line bg-slate-50/70 p-3">
                <div>
                  <p className="text-xs font-medium text-muted">Preference satisfaction</p>
                  <p className="mt-0.5 text-lg font-bold text-ink">98%</p>
                </div>
                <div className="w-28">
                  <Progress value={98} tone="success" label="Preference satisfaction" />
                  <p className="mt-1.5 text-right text-[11px] text-muted">1 soft preference</p>
                </div>
              </div>
              <ul className="space-y-2.5 text-sm">
                {[
                  { time: "08:00", subject: "Mathematics", room: "Room 12", teacher: "Mr. Kamau" },
                  { time: "09:20", subject: "Physics", room: "Lab 2", teacher: "Mr. Ochieng" },
                  { time: "11:00", subject: "Computer Studies", room: "ICT Lab", teacher: "Mr. Kiprotich" },
                ].map((lesson) => (
                  <li key={lesson.time} className="flex items-center gap-3">
                    <span className="w-11 shrink-0 text-xs font-semibold tabular-nums text-muted">{lesson.time}</span>
                    <span className="h-8 w-0.5 rounded-full bg-primary/70" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-ink">{lesson.subject}</span>
                      <span className="block text-[11px] text-muted">{lesson.teacher} · {lesson.room}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
                No hard conflicts
              </span>
              <Button href="/timetable" variant="secondary" size="sm">
                Open workspace
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader
              title="Communication"
              description="Recent announcements"
              icon={<MessageSquare className="h-4 w-4" aria-hidden />}
              action={
                <Button href="/communication" variant="ghost" size="sm">
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                  New
                </Button>
              }
            />
            <ul className="divide-y divide-line">
              {announcements.slice(0, 3).map((item) => (
                <li key={item.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[13px] font-semibold leading-5 text-ink">{item.title}</p>
                    <Badge variant={item.status === "Published" ? "success" : item.status === "Scheduled" ? "info" : "neutral"}>
                      {item.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-muted">
                    {item.audience} · {item.date}
                  </p>
                </li>
              ))}
            </ul>
            <CardFooter>
              <span className="text-xs text-muted">3 of 4 updates this week</span>
              <Link href="/communication" className="text-xs font-semibold text-primary hover:text-primary-dark">
                Open communication
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>

      {/* Registers and payments */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Today's class registers"
            description="6 of 8 classes have marked attendance."
            action={
              <Button href="/attendance" variant="secondary" size="sm">
                All registers
              </Button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px]">
              <thead className="border-b border-line bg-slate-50/60">
                <tr>
                  <th scope="col" className="table-head">Class</th>
                  <th scope="col" className="table-head">Present</th>
                  <th scope="col" className="table-head">Rate</th>
                  <th scope="col" className="table-head text-right">Register</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {classRegister.slice(0, 5).map((row) => {
                  const rate = Math.round((row.present / row.total) * 100);
                  return (
                    <tr key={row.grade}>
                      <td className="table-cell font-semibold text-ink">{row.grade}</td>
                      <td className="table-cell tabular-nums">{row.present} / {row.total}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <Progress value={rate} tone={rate >= 95 ? "success" : rate >= 90 ? "primary" : "warning"} className="w-16" />
                          <span className="text-xs font-medium tabular-nums">{rate}%</span>
                        </div>
                      </td>
                      <td className="table-cell text-right">
                        {row.marked ? (
                          <Badge variant="success">Marked</Badge>
                        ) : (
                          <Badge variant="warning">Pending</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent fee payments"
            description="Latest M-Pesa and bank transactions"
            action={
              <Button href="/finance" variant="secondary" size="sm">
                All payments
              </Button>
            }
          />
          <ul className="divide-y divide-line">
            {transactions.slice(0, 5).map((tx) => (
              <li key={tx.id} className="flex items-center gap-3 px-5 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
                  <FileText className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink">{tx.student}</p>
                  <p className="truncate text-[11px] text-muted">{tx.grade} · {tx.method} · {tx.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-semibold tabular-nums text-ink">{formatKES(tx.amount)}</p>
                  <Badge
                    variant={tx.status === "Completed" ? "success" : tx.status === "Pending" ? "warning" : "danger"}
                    className="mt-0.5 px-1.5 py-0 text-[10px]"
                  >
                    {tx.status}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
