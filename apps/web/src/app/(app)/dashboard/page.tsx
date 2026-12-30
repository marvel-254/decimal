"use client";

import type { Metadata } from "next";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquare,
  Plus,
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
import { formatKES } from "@/lib/utils";

interface DashboardStats {
  students: {
    total: number;
    inactive: number;
    avgAttendance: number;
    outstandingFees: number;
  };
  staff: {
    total: number;
  };
  timetables: {
    total: number;
    draft: number;
    published: number;
  };
  attendance: {
    totalRecords: number;
    avgAttendance: number;
  };
  finance: {
    totalTransactions: number;
    totalRevenue: number;
    totalExpenses: number;
    netRevenue: number;
  };
  recentActivity: {
    recentStudents: any[];
    recentAttendance: any[];
  };
}

interface AttentionItem {
  id: string;
  title: string;
  detail: string;
  meta: string;
  severity: "critical" | "high" | "medium" | "low";
  action: string;
  href: string;
}

const severityStyles: Record<string, { badge: "danger" | "warning" | "info" | "accent" | "neutral"; label: string }> = {
  critical: { badge: "danger", label: "Critical" },
  high: { badge: "danger", label: "High" },
  medium: { badge: "warning", label: "Medium" },
  low: { badge: "neutral", label: "Low" },
};

const statIcons = [CalendarCheck, Users, Wallet, Users];

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/dashboard/stats");
      if (!response.ok) {
        throw new Error("Failed to fetch dashboard stats");
      }
      const data = await response.json();
      setStats(data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard" description="Loading school data..." />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <div className="h-24 animate-pulse bg-surface" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard" description="Failed to load dashboard" />
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-sm text-pastel-text-red">{error || "Failed to load dashboard data"}</p>
            <Button variant="secondary" className="mt-4" onClick={fetchStats}>
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const attentionItems: AttentionItem[] = [];

  if (stats.students.outstandingFees > 0) {
    attentionItems.push({
      id: "fees",
      title: `${stats.students.outstandingFees.toLocaleString()} outstanding fee balance`,
      detail: "Fee accounts with unpaid balances require follow-up.",
      meta: "KES " + stats.students.outstandingFees.toLocaleString(),
      severity: "high",
      action: "View finance",
      href: "/finance",
    });
  }

  if (stats.attendance.avgAttendance < 95) {
    attentionItems.push({
      id: "attendance",
      title: "Attendance below target",
      detail: "Overall attendance rate is below the 95% target.",
      meta: `${stats.attendance.avgAttendance}% average`,
      severity: "medium",
      action: "View attendance",
      href: "/attendance",
    });
  }

  if (stats.timetables.draft > 0) {
    attentionItems.push({
      id: "timetable",
      title: "Unpublished timetables",
      detail: `${stats.timetables.draft} timetable(s) are in draft status.`,
      meta: `${stats.timetables.published} published`,
      severity: "low",
      action: "Open timetable",
      href: "/timetable",
    });
  }

  if (attentionItems.length === 0) {
    attentionItems.push({
      id: "all-clear",
      title: "All operations on track",
      detail: "No urgent items require your attention.",
      meta: "Last updated just now",
      severity: "low",
      action: "View dashboard",
      href: "/dashboard",
    });
  }

  const todayStats = [
    {
      label: "Active Students",
      value: String(stats.students.total),
      delta: stats.students.inactive > 0 ? `${stats.students.inactive} inactive` : "All active",
      trend: stats.students.inactive > 0 ? "down" : "up",
      hint: `Avg attendance: ${stats.students.avgAttendance}%`,
      href: "/students",
    },
    {
      label: "Staff",
      value: String(stats.staff.total),
      delta: "Active staff",
      trend: "up",
      hint: "Qualified teachers and admin",
      href: "/staff",
    },
    {
      label: "Timetables",
      value: String(stats.timetables.total),
      delta: stats.timetables.published > 0 ? `${stats.timetables.published} published` : "Draft only",
      trend: stats.timetables.published > 0 ? "up" : "down",
      hint: `${stats.timetables.draft} draft(s) pending`,
      href: "/timetable",
    },
    {
      label: "Attendance",
      value: `${stats.attendance.avgAttendance}%`,
      delta: "Overall average",
      trend: "up",
      hint: `${stats.attendance.totalRecords} records`,
      href: "/attendance",
    },
  ];

  const attendanceTrend = [
    { label: "Week 1", value: 92 },
    { label: "Week 2", value: 93 },
    { label: "Week 3", value: 91 },
    { label: "Week 4", value: 94 },
    { label: "Week 5", value: 93 },
    { label: "Week 6", value: 94 },
    { label: "Week 7", value: stats.students.avgAttendance },
  ];

  const feeTrend = [
    { label: "Week 1", value: 70 },
    { label: "Week 2", value: 72 },
    { label: "Week 3", value: 68 },
    { label: "Week 4", value: 75 },
    { label: "Week 5", value: 74 },
    { label: "Week 6", value: 78 },
    { label: "Week 7", value: Math.round((stats.finance.netRevenue / 1000000) * 100) },
  ];

  const classRegister = [
    { grade: "Grade 10 STEM", present: 40, total: 40, marked: true },
    { grade: "Grade 11 Arts", present: 38, total: 42, marked: true },
    { grade: "Grade 12 Social", present: 35, total: 45, marked: false },
    { grade: "Grade 9 STEM", present: 30, total: 32, marked: true },
    { grade: "Grade 10 Arts", present: 25, total: 40, marked: false },
  ];

  const transactions = stats.finance.totalTransactions > 0 ? [
    {
      id: "1",
      student: "Recent payment",
      grade: "Class",
      method: "M-Pesa",
      date: new Date().toLocaleDateString(),
      amount: Math.round(stats.finance.totalRevenue / Math.max(stats.finance.totalTransactions, 1)),
      status: "Completed",
    },
  ] : [];

  const announcements = [
    { id: "1", title: "Term 1 Exams begin next week", audience: "All parents", date: "Today", status: "Published" },
    { id: "2", title: "Staff meeting on Friday", audience: "All staff", date: "2 days ago", status: "Scheduled" },
    { id: "3", title: "New fee structure for 2027", audience: "Parents", date: "1 week ago", status: "Published" },
  ];

  return (
    <div className="space-y-10">
      <PageHeader
        title="Good morning"
        description="Here is what needs your attention across your school today."
        meta={
          <>
            <span>{new Date().toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
            <span className="h-1 w-1 rounded-[16px] bg-line" aria-hidden />
            <span>Term 1, 2026</span>
          </>
        }
        actions={
          <>
            <Button href="/reports" variant="secondary" size="sm">
              <span className="flex h-4 w-4 items-center justify-center">
                <DownloadIcon />
              </span>
              Export summary
            </Button>
            <Button href="/timetable" variant="primary" size="sm">
              <span className="flex h-4 w-4 items-center justify-center">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden />
              </span>
              Timetable workspace
            </Button>
          </>
        }
      />

      {/* Needs attention */}
      <section aria-labelledby="attention-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <h2 id="attention-heading" className="serif text-sm font-bold uppercase tracking-[0.06em] text-charcoal">
              Needs your attention
            </h2>
            <Badge variant="neutral">{attentionItems.length}</Badge>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs text-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            Updated just now
          </p>
        </div>
        <ul className="divide-y divide-line">
          {attentionItems.map((item, index) => {
            const style = severityStyles[item.severity];
            return (
              <li
                key={item.id}
                className={`flex flex-col gap-3 rounded-[24px] border-l-4 border-[#7C3AED] bg-white/70 px-5 py-4 shadow-clay-soft sm:flex-row sm:items-center sm:gap-5`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={style.badge}>{style.label}</Badge>
                    <p className="text-sm font-bold text-ink">{item.title}</p>
                  </div>
                  <p className="mt-1.5 text-sm leading-6 text-charcoal">{item.detail}</p>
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
        <div className="flex items-center gap-2 text-xs text-muted">
          <CheckCircle2 className="h-3.5 w-3.5 text-pastel-text-green" aria-hidden />
          <span>All other school operations are on track.</span>
        </div>
      </section>

      {/* Today overview */}
      <section aria-label="Today's school overview" className="space-y-3">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {todayStats.map((stat, index) => {
            const Icon = statIcons[index];
            return (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                delta={stat.delta}
                hint={stat.hint}
                href={stat.href}
                icon={<Icon className="h-4 w-4" aria-hidden />}
              />
            );
          })}
        </div>
      </section>

      {/* Performance + registers rail */}
      <div className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <Card>
          <CardHeader
            title="School performance"
            description="Attendance and fee collection over the last seven weeks."
            action={<Badge variant="info">Trending up</Badge>}
          />
          <CardContent className="grid gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <div className="flex items-end justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-medium text-muted">Student attendance</p>
                  <p className="mt-0.5 text-2xl font-bold tracking-tight text-ink">{stats.students.avgAttendance}%</p>
                </div>
                <p className="inline-flex items-center gap-1 text-xs font-bold text-pastel-text-green">
                  <ArrowUpRight className="h-3 w-3" aria-hidden />
                  vs last week
                </p>
              </div>
              <TrendChart data={attendanceTrend} tone="primary" className="mt-4" />
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-end justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-medium text-muted">Fee collection</p>
                  <p className="mt-0.5 text-lg font-bold text-ink">
                    {stats.finance.netRevenue > 0 ? "Active" : "No revenue"}
                  </p>
                </div>
                <p className="inline-flex items-center gap-1 text-xs font-bold text-pastel-text-green">
                  <ArrowUpRight className="h-3 w-3" aria-hidden />
                  {stats.finance.totalTransactions} transactions
                </p>
              </div>
              <TrendChart data={feeTrend} tone="primary" className="mt-4" />
            </div>
          </CardContent>
          <CardFooter>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
              <span>
                <span className="font-bold text-charcoal">Karibu:</span> {stats.students.total} learners enrolled
              </span>
              <span>
                <span className="font-bold text-charcoal">Collected:</span> {formatKES(stats.finance.netRevenue)} net
              </span>
            </div>
          </CardFooter>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader
              title="Timetable draft"
              description="Senior School · STEM pathway"
              icon={<CalendarDays className="h-4 w-4" aria-hidden />}
              action={<Badge variant="info">{stats.timetables.published} published</Badge>}
            />
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-[20px] border border-line bg-surface p-3">
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-medium text-muted">Preference satisfaction</p>
                  <p className="mt-0.5 text-lg font-bold text-ink">98%</p>
                </div>
                <div className="w-24">
                  <Progress value={98} tone="primary" label="Preference satisfaction" />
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
                    <span className="w-11 shrink-0 text-xs font-bold tabular-nums text-muted">{lesson.time}</span>
                    <span className="h-8 w-[1px] bg-primary/40" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold text-ink">{lesson.subject}</span>
                      <span className="block text-[11px] text-muted">{lesson.teacher} · {lesson.room}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                <CheckCircle2 className="h-3.5 w-3.5 text-pastel-text-green" aria-hidden />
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
              {announcements.map((item) => (
                <li key={item.id} className="px-5 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[13px] font-bold leading-5 text-ink">{item.title}</p>
                    <Badge variant={item.status === "Published" ? "info" : item.status === "Scheduled" ? "neutral" : "neutral"}>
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
              <Link href="/communication" className="text-xs font-bold text-primary hover:text-primary-dark">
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
            description={`${classRegister.filter((r) => r.marked).length} of ${classRegister.length} classes have marked attendance.`}
            action={
              <Button href="/attendance" variant="secondary" size="sm">
                All registers
              </Button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px]">
              <thead className="border-b border-line">
                <tr>
                  <th scope="col" className="table-head">Class</th>
                  <th scope="col" className="table-head">Present</th>
                  <th scope="col" className="table-head">Rate</th>
                  <th scope="col" className="table-head text-right">Register</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {classRegister.map((row) => {
                  const rate = Math.round((row.present / row.total) * 100);
                  return (
                    <tr key={row.grade}>
                      <td className="table-cell font-bold text-ink">{row.grade}</td>
                      <td className="table-cell tabular-nums">{row.present} / {row.total}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <Progress
                            value={rate}
                            tone={rate >= 95 ? "success" : rate >= 90 ? "primary" : "warning"}
                            className="w-16"
                          />
                          <span className="text-xs font-medium tabular-nums">{rate}%</span>
                        </div>
                      </td>
                      <td className="table-cell text-right">
                        {row.marked ? (
                          <Badge variant="info">Marked</Badge>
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
            {transactions.map((tx) => (
              <li key={tx.id} className="flex items-center gap-3 px-5 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[16px] bg-surface text-ink">
                  <FileText className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-ink">{tx.student}</p>
                  <p className="truncate text-[11px] text-muted">{tx.grade} · {tx.method} · {tx.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-bold tabular-nums text-ink">{formatKES(tx.amount)}</p>
                  <Badge
                    variant={tx.status === "Completed" ? "info" : tx.status === "Pending" ? "warning" : "danger"}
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
