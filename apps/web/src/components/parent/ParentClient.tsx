"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock,
  Download,
  GraduationCap,
  Loader2,
  MessageSquare,
  Phone,
  Receipt,
  Smartphone,
  Wallet,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Progress } from "@/components/ui/Progress";
import { Select } from "@/components/ui/Input";
import { announcements, days, periods, timetableGrid } from "@/data/mock";
import { cn, formatKES } from "@/lib/utils";

const children = [
  {
    id: "jane",
    name: "Jane Wanjiku",
    grade: "Grade 8A",
    admission: "GVA-2026-0101",
    attendance: 96,
    balance: 0,
    nextFee: "KES 25,000 · Due 15 Jan 2027",
    mastered: [
      { area: "Mathematics", level: "ME", note: "Strong in algebra; keep practising geometry proofs." },
      { area: "English", level: "EE", note: "Reads fluently and leads group discussions." },
      { area: "Integrated Science", level: "ME", note: "Good lab skills; record observations in detail." },
      { area: "Kiswahili", level: "ME", note: "Confident speaker; expand written composition." },
    ],
  },
  {
    id: "brian",
    name: "Brian Wanjiku",
    grade: "Grade 5",
    admission: "GVA-2026-0204",
    attendance: 91,
    balance: 12500,
    nextFee: "KES 12,500 outstanding · Due 15 Jan 2027",
    mastered: [
      { area: "Mathematics", level: "ME", note: "Secure with fractions; practise word problems." },
      { area: "English", level: "AE", note: "Improving reading fluency — read 10 minutes daily." },
      { area: "Science & Technology", level: "ME", note: "Curious and engaged in experiments." },
    ],
  },
];

const levelStyles: Record<string, string> = {
  EE: "bg-emerald-100 text-emerald-800 border-emerald-200",
  ME: "bg-blue-100 text-blue-800 border-blue-200",
  AE: "bg-amber-100 text-amber-900 border-amber-200",
  BE: "bg-red-100 text-red-800 border-red-200",
};

const weekdayLabels: Record<string, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday" };

export function ParentClient() {
  const [childId, setChildId] = useState("jane");
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);
  const [showAllEvents, setShowAllEvents] = useState(false);

  const child = children.find((c) => c.id === childId) ?? children[0];

  return (
    <div className="space-y-6">
      {/* Overview */}
      <section id="overview" className="scroll-mt-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-muted">Parent portal · Term 1, 2026</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
              Karibu, Mary
            </h1>
            <p className="mt-1 text-sm text-muted">
              A calm view of your children&apos;s attendance, fees and learning progress.
            </p>
          </div>
          <div className="w-full sm:w-64">
            <Select
              label="Viewing child"
              options={children.map((c) => ({ label: `${c.name} · ${c.grade}`, value: c.id }))}
              value={childId}
              onChange={(e) => {
                setChildId(e.target.value);
                setPaid(false);
              }}
            />
          </div>
        </div>

        <div className="mt-5 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
          <Card className="overflow-hidden">
            <div className="relative overflow-hidden bg-ink px-5 py-5 text-white">
              <div className="pointer-events-none absolute inset-0 bg-draft-grid opacity-60" aria-hidden />
              <div className="relative flex flex-wrap items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-base font-bold ring-2 ring-white/20">
                  {child.name.split(" ").map((p) => p[0]).join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-bold tracking-tight">{child.name}</p>
                  <p className="text-xs text-slate-300">
                    {child.grade} · {child.admission} · Green Valley Academy
                  </p>
                </div>
                <Badge variant="success" dot>Active learner</Badge>
              </div>
              <div className="relative mt-5 grid grid-cols-3 gap-3">
                {[
                  { label: "Attendance", value: `${child.attendance}%` },
                  { label: "Fee balance", value: child.balance === 0 ? "Cleared" : formatKES(child.balance) },
                  { label: "Class teacher", value: "Mr. Kamau" },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2.5 backdrop-blur-sm">
                    <p className="text-[11px] text-slate-400">{item.label}</p>
                    <p className="mt-0.5 truncate text-base font-bold">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-line bg-slate-50/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">Next on the calendar</p>
                <p className="mt-2 text-sm font-semibold text-ink">Term 1 closing day · 31 Dec</p>
                <p className="mt-0.5 text-xs leading-5 text-muted">
                  Reports available on the portal from 2:00 PM. Collection closes at 4:30 PM.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAllEvents((v) => !v)}
                  className="mt-2.5 text-xs font-semibold text-primary hover:text-primary-dark"
                >
                  {showAllEvents ? "Hide events" : "See all school events"}
                </button>
              </div>
              <div className="rounded-lg border border-line bg-slate-50/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">Teacher&apos;s note</p>
                <p className="mt-2 text-sm leading-6 text-charcoal">
                  &ldquo;{child.name.split(" ")[0]} is settling well this term. Attendance is strong and
                  effort in class has improved.&rdquo;
                </p>
                <p className="mt-1.5 text-xs text-muted">Mr. James Kamau · Class teacher</p>
              </div>
            </CardContent>
            {showAllEvents && (
              <div className="border-t border-line px-5 py-4">
                <ul className="space-y-2.5 text-sm">
                  {[
                    ["29 Dec", "Senior School pathway orientation · 09:00"],
                    ["31 Dec", "Term 1 closing day · Reports released 14:00"],
                    ["06 Jan", "Term 2 opening day · 07:30"],
                    ["15 Jan", "Term 2 fees due"],
                  ].map(([date, text]) => (
                    <li key={date} className="flex gap-3">
                      <span className="w-12 shrink-0 text-xs font-semibold text-muted">{date}</span>
                      <span className="text-[13px] text-charcoal">{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          {/* Children */}
          <Card id="children" className="scroll-mt-24">
            <CardHeader title="My children" description="Tap to switch the portal view" icon={<GraduationCap className="h-4 w-4" aria-hidden />} />
            <ul className="divide-y divide-line">
              {children.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setChildId(c.id);
                      setPaid(false);
                    }}
                    aria-pressed={childId === c.id}
                    className={cn(
                      "flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors",
                      childId === c.id ? "bg-primary-soft/60" : "hover:bg-slate-50",
                    )}
                  >
                    <Avatar name={c.name} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-semibold text-ink">{c.name}</span>
                      <span className="block text-[11px] text-muted">{c.grade} · {c.attendance}% attendance</span>
                    </span>
                    <span className="text-right">
                      {c.balance === 0 ? (
                        <Badge variant="success">Cleared</Badge>
                      ) : (
                        <span className="text-xs font-semibold text-orange-800">{formatKES(c.balance)}</span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <CardFooter>
              <p className="text-xs text-muted">You only see your own children&apos;s records.</p>
            </CardFooter>
          </Card>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        {/* Attendance */}
        <Card id="attendance" className="scroll-mt-24">
          <CardHeader
            title="Attendance"
            description={`${child.name.split(" ")[0]} · Term 1, 2026`}
            icon={<CalendarCheck className="h-4 w-4" aria-hidden />}
            action={
              <Badge variant={child.attendance >= 95 ? "success" : child.attendance >= 90 ? "info" : "warning"} dot>
                {child.attendance}% present
              </Badge>
            }
          />
          <CardContent className="space-y-5">
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: "Days present", value: "58", tone: "text-emerald-700" },
                { label: "Days absent", value: "2", tone: "text-red-700" },
                { label: "Late arrivals", value: "1", tone: "text-amber-700" },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-line bg-slate-50/60 px-2 py-3">
                  <p className={`text-xl font-bold tabular-nums ${item.tone}`}>{item.value}</p>
                  <p className="text-[11px] text-muted">{item.label}</p>
                </div>
              ))}
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-muted">Recent days</p>
              <div className="flex flex-wrap gap-1.5" role="img" aria-label="Recent attendance: 4 present, 1 absent, 1 late">
                {["P", "P", "P", "A", "P", "L", "P", "P", "P", "P"].map((state, i) => (
                  <span
                    key={i}
                    title={state === "P" ? "Present" : state === "A" ? "Absent" : "Late"}
                    className={cn(
                      "inline-flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold",
                      state === "P" && "bg-emerald-100 text-emerald-800",
                      state === "A" && "bg-red-100 text-red-800",
                      state === "L" && "bg-amber-100 text-amber-900",
                    )}
                  >
                    {state}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-muted">Green = present · Red = absent · Amber = late</p>
            </div>
            {child.attendance < 95 && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-3 text-xs leading-5 text-amber-900">
                <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                If your child is absent, please call the class teacher or reply to the school SMS so the absence can be excused.
              </div>
            )}
          </CardContent>
          <CardFooter>
            <p className="text-xs text-muted">Registers are marked twice daily.</p>
            <a href="#messages" className="text-xs font-semibold text-primary hover:text-primary-dark">Message class teacher</a>
          </CardFooter>
        </Card>

        {/* Fees */}
        <Card id="fees" className="scroll-mt-24">
          <CardHeader
            title="Fees"
            description="Term 1, 2026 fee account"
            icon={<Wallet className="h-4 w-4" aria-hidden />}
            action={<Badge variant={child.balance === 0 ? "success" : "warning"}>{child.balance === 0 ? "Cleared" : "Balance due"}</Badge>}
          />
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-line bg-slate-50/60 p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-muted">Outstanding balance</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-ink">
                    {child.balance === 0 ? "KES 0" : formatKES(child.balance)}
                  </p>
                  <p className="mt-1 text-xs text-muted">{child.nextFee}</p>
                </div>
                <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg", child.balance === 0 ? "bg-emerald-50 text-emerald-700" : "bg-orange-50 text-orange-700")}>
                  {child.balance === 0 ? <CheckCircle2 className="h-5 w-5" aria-hidden /> : <Receipt className="h-5 w-5" aria-hidden />}
                </span>
              </div>
            </div>

            {paid ? (
              <div role="status" className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                <div>
                  <p className="font-semibold">Payment request sent</p>
                  <p className="mt-0.5 text-xs leading-5 text-emerald-800">
                    Enter your M-Pesa PIN on your phone to complete the payment. A receipt will appear here and be sent by SMS.
                  </p>
                </div>
              </div>
            ) : child.balance > 0 ? (
              <Button
                variant="accent"
                size="md"
                className="w-full"
                disabled={paying}
                onClick={() => {
                  setPaying(true);
                  window.setTimeout(() => {
                    setPaying(false);
                    setPaid(true);
                  }, 800);
                }}
              >
                {paying ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Smartphone className="h-4 w-4" aria-hidden />}
                {paying ? "Sending request…" : `Pay ${formatKES(child.balance)} via M-Pesa`}
              </Button>
            ) : (
              <div className="flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-3 text-sm text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                Thank you — no balance outstanding for this term.
              </div>
            )}

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-muted">Recent payments</p>
              <ul className="divide-y divide-line rounded-lg border border-line">
                {[
                  { date: "12 Dec 2026", label: "Term 1 fee payment · M-Pesa", amount: 25000, ref: "SFK7G1A2B3" },
                  { date: "04 Sep 2026", label: "Term 1 deposit · M-Pesa", amount: 15000, ref: "SFK6F9Z8Y7" },
                ].map((tx) => (
                  <li key={tx.ref} className="flex items-center gap-3 px-3.5 py-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
                      <Check className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{tx.label}</p>
                      <p className="text-[11px] text-muted">{tx.date} · {tx.ref}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[13px] font-semibold tabular-nums text-ink">{formatKES(tx.amount)}</p>
                      <button type="button" className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:text-primary-dark">
                        <Download className="h-3 w-3" aria-hidden />
                        Receipt
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Academics + timetable */}
      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Card id="academics" className="scroll-mt-24">
          <CardHeader
            title="Learning progress"
            description="CBE competency levels · Term 1"
            icon={<BookOpen className="h-4 w-4" aria-hidden />}
            action={<Badge variant="info">EE · ME · AE · BE</Badge>}
          />
          <ul className="divide-y divide-line">
            {child.mastered.map((item) => (
              <li key={item.area} className="flex items-start gap-3 px-5 py-3.5">
                <span className={cn("inline-flex h-9 w-10 shrink-0 items-center justify-center rounded-md border text-xs font-bold", levelStyles[item.level])}>
                  {item.level}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-ink">{item.area}</p>
                  <p className="mt-0.5 text-xs leading-5 text-muted">{item.note}</p>
                </div>
              </li>
            ))}
          </ul>
          <CardFooter>
            <p className="text-xs text-muted">Full report card available on closing day, 31 Dec.</p>
            <Button variant="secondary" size="sm">
              <Download className="h-3.5 w-3.5" aria-hidden />
              Report card
            </Button>
          </CardFooter>
        </Card>

        <Card id="timetable" className="scroll-mt-24">
          <CardHeader
            title="Class timetable"
            description={`${child.grade} · Term 1, 2026`}
            icon={<CalendarDays className="h-4 w-4" aria-hidden />}
            action={<Badge variant="neutral">5 days</Badge>}
          />
          <div className="overflow-x-auto p-4">
            <div className="min-w-[520px]">
              <div className="grid grid-cols-[52px_repeat(5,1fr)] gap-1.5">
                <div />
                {days.map((day) => (
                  <div key={day} className="rounded-md bg-ink py-1.5 text-center text-xs font-semibold text-white">
                    {day}
                  </div>
                ))}
              </div>
              {[0, 1, 2].map((periodIndex) => (
                <div key={periodIndex} className="mt-1.5 grid grid-cols-[52px_repeat(5,1fr)] gap-1.5">
                  <span className="flex items-center justify-end pr-1 text-[11px] font-medium tabular-nums text-muted">
                    {periods[periodIndex]}
                  </span>
                  {days.map((day) => {
                    const lesson = timetableGrid.find((cell) => cell.day === day && cell.period === periods[periodIndex]);
                    return (
                      <div
                        key={`${day}-${periodIndex}`}
                        className={cn(
                          "min-h-[46px] rounded-md border px-2 py-1.5",
                          lesson?.tone === "blue" && "border-blue-200 bg-blue-50 text-blue-950",
                          lesson?.tone === "green" && "border-emerald-200 bg-emerald-50 text-emerald-950",
                          lesson?.tone === "orange" && "border-orange-200 bg-orange-50 text-orange-950",
                          lesson?.tone === "violet" && "border-violet-200 bg-violet-50 text-violet-950",
                          (!lesson || lesson.tone === "slate") && "border-slate-200 bg-slate-50 text-slate-800",
                        )}
                      >
                        <p className="truncate text-[11px] font-semibold leading-4">{lesson?.subject ?? "—"}</p>
                        <p className="truncate text-[10px] opacity-70">{lesson?.room}</p>
                      </div>
                    );
                  })}
                </div>
              ))}
              <div className="mt-1.5 flex items-center justify-center rounded-md border border-dashed border-slate-300 bg-slate-50 py-1.5 text-[11px] text-slate-500">
                Break 10:00 · Lunch 12:20 · Afternoon lessons 14:00
              </div>
            </div>
          </div>
          <CardFooter>
            <p className="text-xs text-muted">Subjects rotate weekly; timetable updates are notified.</p>
          </CardFooter>
        </Card>
      </div>

      {/* Messages + profile */}
      <div id="messages" className="scroll-mt-24 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader
            title="School messages"
            description="Announcements and updates from Green Valley Academy"
            icon={<MessageSquare className="h-4 w-4" aria-hidden />}
          />
          <ul className="divide-y divide-line">
            {announcements.slice(0, 4).map((item) => (
              <li key={item.id} className="px-5 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[13px] font-semibold text-ink">{item.title}</p>
                  <span className="shrink-0 text-[11px] text-muted">{item.date}</span>
                </div>
                <p className="mt-1 text-xs leading-5 text-muted">{item.excerpt}</p>
              </li>
            ))}
          </ul>
          <CardFooter>
            <p className="text-xs text-muted">School office · +254 720 000 100</p>
            <a href="tel:+254720000100" className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark">
              <Phone className="h-3.5 w-3.5" aria-hidden />
              Call school
            </a>
          </CardFooter>
        </Card>

        <Card id="profile" className="scroll-mt-24">
          <CardHeader title="My profile" description="Guardian account & preferences" />
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar name="Mary Wanjiku" size="lg" />
              <div>
                <p className="text-[15px] font-bold text-ink">Mary Wanjiku</p>
                <p className="text-xs text-muted">Parent / guardian · 2 children</p>
                <p className="mt-0.5 text-[11px] text-muted">mary.wanjiku@gmail.com</p>
              </div>
            </div>
            <dl className="divide-y divide-line overflow-hidden rounded-lg border border-line text-sm">
              {[
                ["Phone", "+254 712 000 101"],
                ["Preferred channel", "SMS + App"],
                ["Language", "English / Kiswahili"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-medium text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <Button variant="secondary" size="sm" className="w-full">
              <Clock className="h-3.5 w-3.5" aria-hidden />
              Notification preferences
            </Button>
            <div className="flex items-start gap-2 rounded-lg border border-line bg-slate-50/70 px-3 py-2.5 text-[11px] leading-5 text-muted">
              <ArrowDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
              To add or remove a child from your account, contact the school office so records stay protected.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
