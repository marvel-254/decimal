import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  CalendarCheck,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CloudOff,
  GraduationCap,
  LayoutDashboard,
  Lock,
  MessageSquare,
  MoveRight,
  RefreshCw,
  ScrollText,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserPlus,
  UserRound,
  Users,
  Wallet,
  Wifi,
  WifiOff,
} from "lucide-react";
import { LandingHeader } from "@/components/marketing/LandingHeader";
import { ProductPreview } from "@/components/marketing/ProductPreview";
import { Button } from "@/components/ui/Button";

const capabilities = [
  {
    icon: Users,
    title: "Students & NEMIS records",
    body: "Admissions, streams, UPI and LAN identifiers, guardian links, transfers and lifecycle history in one learner record.",
    points: ["Admissions workflow", "Bulk CSV import", "UPI & LAN tracking"],
  },
  {
    icon: BookOpen,
    title: "CBE academics",
    body: "Map KICD learning areas, strands and sub-strands, then record mastery with EE, ME, AE and BE rubrics.",
    points: ["2-6-3-3-3 structure", "Digital portfolios", "CBE report cards"],
  },
  {
    icon: CalendarCheck,
    title: "Attendance & security",
    body: "Take daily or lesson registers on any device. Flag chronic absence and notify guardians the moment it matters.",
    points: ["Offline registers", "Gate check-in", "Absence alerts"],
  },
  {
    icon: Wallet,
    title: "Fees & M-Pesa",
    body: "Set termly fee structures, reconcile M-Pesa STK and C2B payments, and issue digital receipts automatically.",
    points: ["Fee structures", "STK Push", "Receipts & arrears"],
  },
  {
    icon: MessageSquare,
    title: "Communication",
    body: "Reach the right guardians and staff with targeted announcements, in-app messages and Kiswahili-ready templates.",
    points: ["Announcements", "Targeted groups", "Notification centre"],
  },
  {
    icon: CalendarDays,
    title: "Timetables & office",
    body: "Generate conflict-free timetables for classes, teachers and rooms with constraint weights that reflect your school.",
    points: ["Constraint engine", "Teacher workload", "Export .fet / CSV"],
  },
];

const timetableDays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const timetableRows = [
  { time: "08:00", cells: ["Mathematics", "English", "Science", "Mathematics", "English"] },
  { time: "09:00", cells: ["English", "Mathematics", "Kiswahili", "Social Studies", "Mathematics"] },
  { time: "10:00", cells: ["Science", "Kiswahili", "Mathematics", "Conflict", "Science"] },
  { time: "11:00", cells: ["Kiswahili", "Social Studies", "Creative Arts", "English", "Physical Ed."] },
];

const roles = [
  {
    title: "Super Admin",
    description: "Platform health, schools needing attention, subscriptions and audit — with a clear context banner when entering a school.",
    href: "/super-admin",
  },
  {
    title: "Principal",
    description: "One command centre for attendance, fees, academics, staff and timetables. Know what needs action today.",
    href: "/dashboard",
  },
  {
    title: "Teacher",
    description: "Today's lessons, fast attendance, marks entry and workload — designed to stay useful on poor connections.",
    href: "/teacher",
  },
  {
    title: "Finance & staff",
    description: "Focused workspaces for bursars, admissions officers and the front office without unnecessary clutter.",
    href: "/finance",
  },
  {
    title: "Parent",
    description: "A calm view of each child's attendance, fees, competency progress and school messages.",
    href: "/parent",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <LandingHeader />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-line bg-white">
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 bg-dot-grid opacity-60 lg:block" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:px-8 lg:pb-24 lg:pt-20">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-slate-50 py-1 pl-1.5 pr-3 text-xs font-medium text-charcoal">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white">
                  <GraduationCap className="h-3 w-3" aria-hidden />
                </span>
                Built for Kenya&apos;s CBE and dual-curriculum schools
              </div>
              <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.04] tracking-[-0.035em] text-ink sm:text-5xl lg:text-6xl">
                Run your school with clarity.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Administration, academics, attendance, finance, admissions, communication and
                constraint-based timetabling in one connected platform — so you always know what
                needs attention today.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button href="/register" variant="accent" size="lg" className="w-full sm:w-auto">
                  Register your school
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
                <Button href="/login" variant="secondary" size="lg" className="w-full sm:w-auto">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[11px] font-bold text-slate-600" aria-hidden>
                    G
                  </span>
                  Sign in with Google
                </Button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
                {["Guided setup", "Works offline", "All roles included"].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
              <ProductPreview />
            </div>
          </div>
        </section>

        {/* Attention-first */}
        <section className="border-b border-line bg-surface py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:px-8">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-900">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
                Action before information
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">
                Start every day with what needs your attention.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">
                Decimal does not bury you in dashboards of equal metrics. It surfaces the handful of
                things that matter, explains why they matter, and links straight to the workflow
                that resolves them.
              </p>
              <dl className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-line bg-white p-4">
                  <dt className="text-xs font-medium text-muted">What happened</dt>
                  <dd className="mt-1 text-sm font-semibold text-ink">12 attendance concerns</dd>
                </div>
                <div className="rounded-lg border border-line bg-white p-4">
                  <dt className="text-xs font-medium text-muted">What can I do</dt>
                  <dd className="mt-1 text-sm font-semibold text-ink">Review and notify guardians</dd>
                </div>
              </dl>
            </div>

            <ul className="space-y-3">
              {[
                {
                  severity: "border-l-red-500",
                  label: "High",
                  title: "12 students need attendance follow-up",
                  body: "4 learners have no guardian reason recorded for three or more absences this week.",
                  action: "Review attendance",
                },
                {
                  severity: "border-l-orange-500",
                  label: "High",
                  title: "8 fee accounts are overdue",
                  body: "KES 412,500 outstanding across Term 1. Five reminders have not been sent yet.",
                  action: "Review fees",
                },
                {
                  severity: "border-l-amber-400",
                  label: "Medium",
                  title: "3 admission applications await review",
                  body: "Grade 7 and Grade 10 transfer applications were submitted in the last 48 hours.",
                  action: "Open admissions",
                },
              ].map((item) => (
                <li
                  key={item.title}
                  className={`flex flex-col gap-3 rounded-lg border border-line bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:gap-5 border-l-4 ${item.severity}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-muted">
                        {item.label}
                      </span>
                      <span className="text-sm font-semibold text-ink">{item.title}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{item.body}</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-line bg-white px-3 py-2 text-[13px] font-semibold text-charcoal sm:self-center">
                    {item.action}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </li>
              ))}
              <li className="flex items-center gap-2 px-1 pt-2 text-sm text-muted">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />
                When nothing needs attention, the workspace stays quiet.
              </li>
            </ul>
          </div>
        </section>

        {/* Platform */}
        <section id="platform" className="scroll-mt-16 border-b border-line bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-primary">Everything your school runs on</p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">
                One platform, from admission to graduation.
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600">
                Replace scattered spreadsheets, paper registers and disconnected messages with one
                coherent record of the school. Public and private, junior and senior, CBE or
                dual-curriculum.
              </p>
            </div>

            <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
              {capabilities.map((cap) => (
                <article key={cap.title} className="flex flex-col bg-white p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <cap.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-[17px] font-semibold tracking-tight text-ink">{cap.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{cap.body}</p>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {cap.points.map((point) => (
                      <li
                        key={point}
                        className="rounded-md border border-line bg-slate-50 px-2 py-1 text-[11px] font-medium text-charcoal"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
              <span className="font-medium text-charcoal">Also included:</span>
              {["Staff & TPAD", "Payroll & statutory", "Reports", "Library & inventory", "Boarding", "Transport"].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-slate-400" aria-hidden />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Timetable differentiator */}
        <section id="timetable" className="relative scroll-mt-16 overflow-hidden bg-ink py-16 text-white sm:py-24">
          <div className="pointer-events-none absolute inset-0 bg-draft-grid opacity-60" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-blue-100">
                <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden />
                Timetabling that explains itself
              </p>
              <h2 className="mt-5 text-3xl font-bold tracking-[-0.025em] sm:text-4xl">
                Build better timetables. Automatically.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-slate-300">
                A deterministic constraint engine generates class, teacher and room timetables —
                then explains every conflict, shows the suggested resolution, and waits for your
                approval before anything changes.
              </p>
              <ul className="mt-8 space-y-3">
                {[
                  "Hard and soft constraints with adjustable weights for your school context",
                  "Senior School pathway protection for STEM, Arts & Sports, and Social Sciences",
                  "Prevents shared lab, workshop and double-booking conflicts",
                  "Reports preference satisfaction — never silent, unexplained edits",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-6 text-slate-200">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/timetable" variant="accent">
                  Open timetable workspace
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
                <Button href="/register" variant="secondary" className="border-white/20 bg-white/5 text-white hover:border-white/30 hover:bg-white/10">
                  See a guided demo
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.06] shadow-lg backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-white">Grade 10 STEM · Master draft</p>
                    <p className="text-xs text-slate-400">Senior School · Term 1, 2026</p>
                  </div>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    98% preference satisfaction
                  </span>
                </div>

                <div className="overflow-x-auto p-4">
                  <div className="min-w-[520px]">
                    <div className="grid grid-cols-[56px_repeat(5,1fr)] gap-1.5 text-center text-[11px] font-semibold text-slate-400">
                      <span />
                      {timetableDays.map((day) => (
                        <span key={day} className="py-1">{day}</span>
                      ))}
                    </div>
                    {timetableRows.map((row) => (
                      <div key={row.time} className="mt-1.5 grid grid-cols-[56px_repeat(5,1fr)] gap-1.5">
                        <span className="flex items-center justify-end pr-1 text-[11px] text-slate-400">{row.time}</span>
                        {row.cells.map((cell, i) => {
                          const conflict = cell === "Conflict";
                          return (
                            <div
                              key={`${row.time}-${i}`}
                              className={
                                conflict
                                  ? "flex min-h-[46px] flex-col justify-center rounded-md border border-red-400/50 bg-red-500/15 px-2 py-1.5 text-left"
                                  : "flex min-h-[46px] flex-col justify-center rounded-md border border-white/10 bg-white/[0.06] px-2 py-1.5 text-left"
                              }
                            >
                              {conflict ? (
                                <>
                                  <span className="text-[11px] font-semibold leading-tight text-red-200">Mathematics ×2</span>
                                  <span className="text-[10px] leading-tight text-red-300/80">Mr. Kamau conflict</span>
                                </>
                              ) : (
                                <>
                                  <span className="truncate text-[11px] font-semibold leading-tight text-white/90">{cell}</span>
                                  <span className="truncate text-[10px] leading-tight text-slate-400">
                                    {i % 2 === 0 ? "J. Kamau" : "F. Njeri"}
                                  </span>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                    <div className="mt-1.5 grid grid-cols-[56px_repeat(5,1fr)] gap-1.5">
                      <span className="flex items-center justify-end pr-1 text-[11px] text-slate-400">12:00</span>
                      <div className="col-span-5 flex min-h-[38px] items-center rounded-md border border-dashed border-white/10 px-3 text-[11px] text-slate-400">
                        Break &amp; lunch · protected by BreakTimes constraint
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-red-400/25 bg-[#1a2337] p-4 shadow-lg">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-red-500/15 text-red-300">
                    <AlertTriangle className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-white">Collision detected</p>
                      <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold text-red-300">Critical</span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-300">
                      Mr. Kamau is assigned to Grade 8A Mathematics and Grade 9B Mathematics at
                      10:00 on Thursday.
                    </p>
                    <div className="mt-3 rounded-lg border border-white/10 bg-white/[0.05] p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                        Suggested resolution
                      </p>
                      <p className="mt-1 text-sm text-white">
                        Move Grade 9B Mathematics to Tuesday 11:00
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-accent px-3 text-xs font-semibold text-white transition-colors hover:bg-accent-dark"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden />
                        Fix with AI
                      </button>
                      <button
                        type="button"
                        className="inline-flex min-h-9 items-center rounded-md border border-white/15 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/5"
                      >
                        Fix manually
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Offline */}
        <section id="offline" className="scroll-mt-16 border-b border-line bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                  <CloudOff className="h-4 w-4" aria-hidden />
                  Offline-first by design
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">
                  Keep working when the connection doesn&apos;t.
                </h2>
                <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">
                  Teachers can take attendance, view timetables and record marks without worrying
                  about the network. Changes save on the device, queue up, and sync automatically
                  when the connection returns.
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                  {[
                    "Attendance, timetable viewing and marks entry work offline",
                    "Critical records keep a version trail — never silently overwritten",
                    "Conflicts are shown only when a real conflict needs your decision",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4">
                <div className="card p-5">
                  <div className="grid gap-2 sm:grid-cols-4 sm:items-center">
                    {[
                      { icon: Wifi, title: "Online", sub: "Work as usual" },
                      { icon: WifiOff, title: "Offline", sub: "Saved on device" },
                      { icon: RefreshCw, title: "Reconnect", sub: "Sync 8 changes" },
                      { icon: CheckCircle2, title: "Synced", sub: "All up to date" },
                    ].map((step, i) => (
                      <div key={step.title} className="relative flex items-center gap-3 rounded-lg border border-line bg-slate-50/70 p-3 sm:block">
                        <step.icon className={`h-5 w-5 ${i === 3 ? "text-emerald-600" : i === 1 ? "text-amber-600" : "text-primary"}`} aria-hidden />
                        <p className="mt-0 text-sm font-semibold text-ink sm:mt-2">{step.title}</p>
                        <p className="text-xs text-muted">{step.sub}</p>
                        {i < 3 && (
                          <MoveRight className="absolute -right-3 top-1/2 hidden h-4 w-4 -translate-y-1/2 text-slate-300 sm:block" aria-hidden />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card overflow-hidden">
                  <div className="flex items-center justify-between border-b border-line bg-amber-50/70 px-5 py-3">
                    <p className="inline-flex items-center gap-2 text-sm font-semibold text-amber-900">
                      <AlertTriangle className="h-4 w-4" aria-hidden />
                      Attendance conflict
                    </p>
                    <span className="text-xs font-medium text-amber-800">Needs review</span>
                  </div>
                  <div className="grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-ink">Jane Wanjiku · Grade 8A</p>
                      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-md border border-line bg-slate-50 p-2.5">
                          <p className="text-[11px] font-medium text-muted">This device (offline)</p>
                          <p className="mt-0.5 font-semibold text-ink">Present</p>
                        </div>
                        <div className="rounded-md border border-line bg-slate-50 p-2.5">
                          <p className="text-[11px] font-medium text-muted">Current server</p>
                          <p className="mt-0.5 font-semibold text-ink">Absent</p>
                        </div>
                      </div>
                      <p className="mt-2 text-xs text-muted">
                        Changed while this device was offline. Choose which record to keep.
                      </p>
                    </div>
                    <Button variant="secondary" size="sm">
                      Review &amp; resolve
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Roles */}
        <section id="roles" className="scroll-mt-16 border-b border-line bg-surface py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-primary">One platform, built around every role</p>
                <h2 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">
                  Each person sees exactly what they need.
                </h2>
                <p className="mt-4 text-base leading-7 text-slate-600">
                  The same design system, shaped into focused portals for the people who keep the
                  school running — from platform administrators to parents on a phone.
                </p>
              </div>
              <Button href="/login" variant="secondary">
                Sign in to your portal
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {roles.map((role) => (
                <Link
                  key={role.title}
                  href={role.href}
                  className="group flex flex-col rounded-lg border border-line bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-ink text-white">
                    <UserRound className="h-4 w-4" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold text-ink">{role.title}</h3>
                  <p className="mt-1.5 flex-1 text-[13px] leading-5 text-slate-600">{role.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                    Preview portal
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Trust */}
        <section className="border-b border-line bg-white py-14">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              {
                icon: Lock,
                title: "Role-based access",
                body: "Parents see only their children. Teachers see their classes. Organization data stays isolated.",
              },
              {
                icon: ScrollText,
                title: "Audit trails",
                body: "Sensitive actions record who did what, in which school, and when.",
              },
              {
                icon: ShieldCheck,
                title: "Data protection",
                body: "Built around the Kenya Data Protection Act (2019) with encrypted backups and access controls.",
              },
              {
                icon: Smartphone,
                title: "Responsive from day one",
                body: "A single interface that adapts from office desktops to a teacher's phone in a classroom.",
              },
            ].map((item) => (
              <div key={item.title}>
                <item.icon className="h-5 w-5 text-primary" aria-hidden />
                <h3 className="mt-3 text-sm font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-2xl bg-primary px-6 py-12 sm:px-12 sm:py-14">
              <div className="pointer-events-none absolute inset-0 bg-draft-grid opacity-70" aria-hidden />
              <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-xl">
                  <h2 className="text-3xl font-bold tracking-[-0.025em] text-white sm:text-4xl">
                    Ready to run your school differently?
                  </h2>
                  <p className="mt-3 text-base leading-7 text-blue-100">
                    Register your school in a few guided steps. Detailed setup can wait until your
                    account is approved.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
                  <Button href="/register" variant="accent" size="lg">
                    Register your school
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                  <Button
                    href="/login"
                    variant="secondary"
                    size="lg"
                    className="border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/15"
                  >
                    Sign in
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md border border-line bg-white">
                <Image src="/logo-mark.png" alt="" width={26} height={30} className="h-[26px] w-auto" />
              </span>
              <span className="text-[15px] font-bold tracking-tight text-ink">Decimal</span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-6 text-muted">
              The school management platform for Kenyan competency-based education. Operations,
              academics and timetabling in one calm place.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted">
              <Building2 className="h-3.5 w-3.5" aria-hidden />
              Nairobi, Kenya
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-charcoal">Platform</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {["School operations", "CBE academics", "Fees & M-Pesa", "Timetables", "Offline sync"].map((item) => (
                <li key={item}><a href="#platform" className="hover:text-ink">{item}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-charcoal">For schools</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><Link href="/register" className="hover:text-ink">Register a school</Link></li>
              <li><Link href="/login" className="hover:text-ink">Sign in</Link></li>
              <li><Link href="/dashboard" className="hover:text-ink">Principal portal</Link></li>
              <li><Link href="/teacher" className="hover:text-ink">Teacher portal</Link></li>
              <li><Link href="/parent" className="hover:text-ink">Parent portal</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-charcoal">Company</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li><a href="#" className="hover:text-ink">About</a></li>
              <li><a href="#" className="hover:text-ink">Privacy</a></li>
              <li><a href="#" className="hover:text-ink">Terms</a></li>
              <li><a href="#" className="hover:text-ink">Contact</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>© 2026 Decimal. Built for Kenyan schools.</p>
            <p className="inline-flex items-center gap-1.5">
              <LayoutDashboard className="h-3.5 w-3.5" aria-hidden />
              CBE · 2-6-3-3-3 · NEMIS-ready
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
