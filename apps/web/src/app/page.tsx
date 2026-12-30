import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Check,
  Clock,
  GraduationCap,
  MessageSquare,
  Sparkles,
  Star,
  Users,
  Wallet,
} from "lucide-react";
import { LandingHeader } from "@/components/marketing/LandingHeader";
import { Button } from "@/components/ui/Button";

const capabilities = [
  {
    icon: GraduationCap,
    title: "Students & NEMIS records",
    body: "Admissions, streams, UPI and LAN identifiers, guardian links, transfers and lifecycle history in one learner record.",
    points: ["Admissions workflow", "Bulk CSV import", "UPI & LAN tracking"],
    orb: "from-[#60A5FA] to-[#2563EB]",
  },
  {
    icon: BookOpen,
    title: "CBE academics",
    body: "Map KICD learning areas, strands and sub-strands, then record mastery with EE, ME, AE and BE rubrics.",
    points: ["2-6-3-3-3 structure", "Digital portfolios", "CBE report cards"],
    orb: "from-[#F9A8D4] to-[#DB2777]",
  },
  {
    icon: CalendarCheck,
    title: "Attendance & security",
    body: "Take daily or lesson registers on any device. Flag chronic absence and notify guardians the moment it matters.",
    points: ["Offline registers", "Gate check-in", "Absence alerts"],
    orb: "from-[#6EE7B7] to-[#059669]",
  },
  {
    icon: Wallet,
    title: "Fees & M-Pesa",
    body: "Set termly fee structures, reconcile M-Pesa STK and C2B payments, and issue digital receipts automatically.",
    points: ["Fee structures", "STK Push", "Receipts & arrears"],
    orb: "from-[#FCD34D] to-[#D97706]",
  },
  {
    icon: MessageSquare,
    title: "Communication",
    body: "Reach the right guardians and staff with targeted announcements, in-app messages and Kiswahili-ready templates.",
    points: ["Announcements", "Targeted groups", "Notification centre"],
    orb: "from-[#7DD3FC] to-[#0284C7]",
  },
  {
    icon: CalendarDays,
    title: "Timetables & office",
    body: "Generate conflict-free timetables for classes, teachers and rooms with constraint weights that reflect your school.",
    points: ["Constraint engine", "Teacher workload", "Export .fet / CSV"],
    orb: "from-[#C4B5FD] to-[#7C3AED]",
  },
];

const roles = [
  {
    title: "Super Admin",
    description: "Platform health, schools needing attention, subscriptions and audit.",
    href: "/super-admin",
    orb: "from-[#60A5FA] to-[#2563EB]",
  },
  {
    title: "Principal",
    description: "One command centre for attendance, fees, academics, staff and timetables.",
    href: "/dashboard",
    orb: "from-[#C4B5FD] to-[#7C3AED]",
  },
  {
    title: "Teacher",
    description: "Today's lessons, fast attendance, marks entry and workload.",
    href: "/teacher",
    orb: "from-[#F9A8D4] to-[#DB2777]",
  },
  {
    title: "Finance & staff",
    description: "Focused workspaces for bursars, admissions officers and the front office.",
    href: "/finance",
    orb: "from-[#6EE7B7] to-[#059669]",
  },
  {
    title: "Parent",
    description: "A calm view of each child's attendance, fees, competency progress and school messages.",
    href: "/parent",
    orb: "from-[#FCD34D] to-[#D97706]",
  },
];

const steps = [
  {
    n: "1",
    title: "Register your school",
    body: "A short guided form — school name, county, principal details. No long setup on day one.",
    orb: "from-[#60A5FA] to-[#2563EB]",
  },
  {
    n: "2",
    title: "Shape your structure",
    body: "Add classes, streams, learning areas and staff. Decimal turns the messy bits into a tidy record.",
    orb: "from-[#C4B5FD] to-[#7C3AED]",
  },
  {
    n: "3",
    title: "Run the term",
    body: "Take attendance, collect fees, publish timetables and message parents from one shared desk.",
    orb: "from-[#F9A8D4] to-[#DB2777]",
  },
];

const stats = [
  { value: "47", label: "counties covered", orb: "from-[#A78BFA] to-[#7C3AED]" },
  { value: "CBE", label: "2-6-3-3-3 ready", orb: "from-[#38BDF8] to-[#0284C7]" },
  { value: "100%", label: "offline-capable", orb: "from-[#34D399] to-[#059669]" },
  { value: "1", label: "calm school day", orb: "from-[#F472B6] to-[#DB2777]" },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-surface text-ink">
      <LandingHeader />

      <main>
        {/* Hero */}
        <section className="relative py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
              <div>
                <span className="clay-chip inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] text-primary">
                  <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-white shadow-clay-soft">
                    <Image src="/logo-mark.png" alt="" width={16} height={18} className="h-4 w-auto" />
                  </span>
                  Built for Kenya&apos;s CBE schools
                </span>

                <h1 className="clay-text-gradient mt-6 font-serif text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
                  Run your school with clarity.
                </h1>
                <p className="mt-6 max-w-xl text-base font-medium leading-relaxed text-muted sm:text-lg">
                  Administration, academics, attendance, finance, admissions, communication and
                  constraint-based timetabling in one connected platform — so you always know what
                  needs attention today.
                </p>

                <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <Button href="/register" variant="primary" size="lg" className="w-full sm:w-auto">
                    Register your school
                    <ArrowRight className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                  </Button>
                  <Button href="/login" variant="secondary" size="lg" className="w-full sm:w-auto">
                    Sign in
                  </Button>
                </div>

                <div className="mt-9 flex flex-wrap gap-2.5">
                  {["Guided setup", "Works offline", "All roles included"].map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3.5 py-2 text-xs font-bold text-ink shadow-clay-soft"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#6EE7B7] to-[#059669] text-white">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                      </span>
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Abstract clay composition */}
              <div className="relative mx-auto w-full max-w-md lg:max-w-none">
                <div className="absolute -left-6 top-8 h-24 w-24 animate-clay-float rounded-full bg-gradient-to-br from-[#FBCFE8] to-[#EC4899] opacity-90 shadow-clay-button" aria-hidden />
                <div className="absolute -right-4 top-24 h-16 w-16 animate-clay-float-delayed rounded-[22px] bg-gradient-to-br from-[#BAE6FD] to-[#0EA5E9] shadow-clay-button" aria-hidden />
                <div className="absolute -bottom-4 left-10 h-14 w-14 animate-clay-float-slow rounded-full bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] shadow-clay-button" aria-hidden />

                <div className="relative rounded-[44px] border border-white/80 bg-gradient-to-br from-[#DDD6FE] via-[#EDE9FE] to-[#FBCFE8] p-5 shadow-clay-deep sm:p-6">
                  <div className="rounded-[32px] border border-white/80 bg-white/80 p-5 shadow-clay-card backdrop-blur-xl">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#C4B5FD] to-[#7C3AED] p-2 shadow-clay-button">
                          <Image src="/logo-mark.png" alt="" width={24} height={27} className="h-6 w-auto brightness-0 invert" />
                        </span>
                        <div>
                          <p className="font-serif text-sm font-extrabold leading-none text-ink">Today at Green Valley</p>
                          <p className="mt-1.5 text-xs font-medium text-muted">Term 1 · Monday</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-gradient-to-br from-[#6EE7B7] to-[#059669] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-clay-soft">
                        Live
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-[24px] bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] p-4 text-white shadow-clay-button">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-white/75">Attendance</p>
                        <p className="mt-2 font-serif text-3xl font-black leading-none">94%</p>
                        <p className="mt-1.5 text-xs font-medium text-white/80">1,204 present</p>
                      </div>
                      <div className="rounded-[24px] bg-white p-4 shadow-clay-card">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Fees today</p>
                        <p className="mt-2 font-serif text-3xl font-black leading-none text-ink">42k</p>
                        <p className="mt-1.5 text-xs font-medium text-muted">M-Pesa reconciled</p>
                      </div>
                    </div>

                    <div className="mt-3 rounded-[24px] bg-white/90 p-4 shadow-clay-soft">
                      <div className="flex items-center justify-between">
                        <p className="font-serif text-xs font-extrabold uppercase tracking-wide text-muted">Next lessons</p>
                        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-bold text-primary">Grade 10 STEM</span>
                      </div>
                      <div className="mt-3 space-y-2">
                        {[
                          ["08:20", "Integrated Science · Lab 2", "from-[#60A5FA] to-[#2563EB]"],
                          ["09:40", "Mathematics · Room 12", "from-[#C4B5FD] to-[#7C3AED]"],
                          ["11:00", "Pre-Technical · Workshop", "from-[#F9A8D4] to-[#DB2777]"],
                        ].map(([time, lesson, tone]) => (
                          <div key={time} className="flex items-center gap-2.5 rounded-2xl bg-[#F7F4FC] px-3 py-2 shadow-clay-pressed-sm">
                            <span className={`h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-br ${tone}`} aria-hidden />
                            <span className="font-serif text-xs font-extrabold text-ink">{time}</span>
                            <span className="truncate text-xs font-medium text-muted">{lesson}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute -right-3 -top-5 hidden animate-clay-float-delayed rounded-full bg-white px-4 py-2.5 text-xs font-bold text-ink shadow-clay-card sm:flex sm:items-center sm:gap-1.5">
                  <Sparkles className="h-4 w-4 text-[#DB2777]" strokeWidth={2.5} aria-hidden />
                  Timetable ready in 4 clicks
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stat orbs */}
        <section className="relative py-10 sm:py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-5 sm:gap-8 md:grid-cols-4">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className={`mx-auto flex aspect-square w-full max-w-[210px] flex-col items-center justify-center rounded-full bg-gradient-to-br ${stat.orb} p-6 text-center text-white shadow-clay-card transition-transform duration-300 hover:scale-110 ${
                    index % 2 === 0 ? "animate-clay-breathe" : "animate-clay-breathe animation-delay-2000"
                  }`}
                >
                  <span className="font-serif text-4xl font-black leading-none sm:text-5xl">{stat.value}</span>
                  <span className="mt-2 max-w-[8rem] text-xs font-bold uppercase tracking-wide text-white/85 sm:text-sm">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it starts */}
        <section id="how" className="relative py-20 sm:py-28">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">How it starts</p>
              <h2 className="mt-3 font-serif text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl md:text-5xl">
                From paper piles to one calm school day.
              </h2>
              <p className="mt-4 text-base font-medium leading-relaxed text-muted sm:text-lg">
                Three simple steps — your team knows exactly what happens next.
              </p>
            </div>

            <div className="mt-14 grid gap-7 md:grid-cols-3">
              {steps.map((step, index) => (
                <article
                  key={step.n}
                  className={`group card card-hover bg-white/70 p-7 sm:p-8 ${index === 1 ? "md:translate-y-6" : ""}`}
                >
                  <span
                    className={`flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${step.orb} font-serif text-2xl font-black text-white shadow-clay-button transition-transform duration-300 group-hover:scale-110`}
                  >
                    {step.n}
                  </span>
                  <h3 className="mt-6 font-serif text-2xl font-extrabold text-ink">{step.title}</h3>
                  <p className="mt-3 text-base font-medium leading-relaxed text-muted">{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Platform — bento grid */}
        <section id="platform" className="relative py-20 sm:py-28">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">Everything your school runs on</p>
              <h2 className="mt-3 font-serif text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl md:text-5xl">
                One platform, from admission to graduation.
              </h2>
              <p className="mt-4 text-base font-medium leading-relaxed text-muted sm:text-lg">
                Replace scattered spreadsheets, paper registers and disconnected messages with one
                coherent record of the school.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {capabilities.map((cap, index) => {
                const Icon = cap.icon;
                const featured = index === 0;
                return (
                  <article
                    key={cap.title}
                    className={
                      featured
                        ? "group relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#DB2777] p-8 text-white shadow-clay-card transition-all duration-500 hover:-translate-y-2 hover:shadow-clay-card-hover sm:p-10 md:col-span-2 lg:row-span-2"
                        : "group card card-hover flex flex-col bg-white/70 p-7 sm:p-8"
                    }
                  >
                    {featured && (
                      <>
                        <span className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/15 blur-2xl" aria-hidden />
                        <span className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-[#F9A8D4]/25 blur-2xl" aria-hidden />
                      </>
                    )}
                    <span
                      className={`relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${cap.orb} text-white shadow-clay-button transition-transform duration-300 group-hover:scale-110 ${
                        featured ? "ring-2 ring-white/40" : ""
                      }`}
                    >
                      <Icon className="h-7 w-7" strokeWidth={2.5} aria-hidden />
                    </span>
                    <h3
                      className={`relative mt-6 font-serif font-extrabold text-ink ${
                        featured ? "text-3xl text-white sm:text-4xl" : "text-xl"
                      }`}
                    >
                      {cap.title}
                    </h3>
                    <p
                      className={`relative mt-3 text-base font-medium leading-relaxed ${
                        featured ? "max-w-md text-white/85 sm:text-lg" : "text-muted"
                      }`}
                    >
                      {cap.body}
                    </p>
                    <ul className="relative mt-6 flex flex-wrap gap-2">
                      {cap.points.map((point) => (
                        <li
                          key={point}
                          className={
                            featured
                              ? "rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white shadow-[inset_2px_2px_4px_rgba(0,0,0,0.12),inset_-2px_-2px_4px_rgba(255,255,255,0.2)]"
                              : "rounded-full bg-surface px-3 py-1.5 text-xs font-bold text-muted shadow-clay-pressed-sm"
                          }
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                    {featured && (
                      <div className="relative mt-auto pt-8">
                        <Link
                          href="/register"
                          className="inline-flex items-center gap-2 rounded-[20px] bg-white px-6 py-4 text-sm font-bold text-primary shadow-clay-button transition-all duration-200 hover:-translate-y-1 hover:shadow-clay-button-hover active:scale-[0.92]"
                        >
                          Start with admissions
                          <ArrowRight className="h-4 w-4" strokeWidth={2.5} aria-hidden />
                        </Link>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="clay-panel mt-10 flex flex-wrap items-center gap-2.5 p-5">
              <span className="mr-1 font-serif text-sm font-extrabold text-ink">Also included:</span>
              {["Staff & TPAD", "Payroll & statutory", "Reports", "Library & inventory", "Boarding", "Transport"].map(
                (item) => (
                  <span key={item} className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold text-muted shadow-clay-soft">
                    {item}
                  </span>
                ),
              )}
            </div>
          </div>
        </section>

        {/* Roles */}
        <section id="roles" className="relative py-20 sm:py-28">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="flex max-w-3xl flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">One platform, every role</p>
                <h2 className="mt-3 font-serif text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl md:text-5xl">
                  Each person sees exactly what they need.
                </h2>
                <p className="mt-4 text-base font-medium leading-relaxed text-muted sm:text-lg">
                  The same clay-soft workspace, shaped into focused portals for the people who keep
                  the school running.
                </p>
              </div>
              <Button href="/login" variant="secondary" className="shrink-0">
                Sign in to your portal
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} aria-hidden />
              </Button>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {roles.map((role) => (
                <Link
                  key={role.title}
                  href={role.href}
                  className="group card card-hover flex flex-col p-6 sm:p-7"
                >
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${role.orb} font-serif text-lg font-black text-white shadow-clay-button transition-transform duration-300 group-hover:scale-110`}
                  >
                    {role.title.charAt(0)}
                  </span>
                  <h3 className="mt-5 font-serif text-lg font-extrabold leading-tight text-ink">{role.title}</h3>
                  <p className="mt-2 flex-1 text-sm font-medium leading-relaxed text-muted">{role.description}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary">
                    Preview portal
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" strokeWidth={2.5} aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="relative py-20 sm:py-28">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#DB2777] px-7 py-12 text-white shadow-clay-deep sm:rounded-[52px] sm:px-14 sm:py-16">
              <span className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/15 blur-3xl" aria-hidden />
              <span className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-[#38BDF8]/25 blur-3xl" aria-hidden />
              <span className="pointer-events-none absolute right-[18%] top-8 hidden h-16 w-16 animate-clay-float items-center justify-center rounded-full bg-white/20 shadow-[inset_3px_3px_6px_rgba(255,255,255,0.35),inset_-3px_-3px_6px_rgba(0,0,0,0.15)] sm:flex" aria-hidden>
                <Star className="h-7 w-7 fill-[#FDE68A] text-[#FDE68A]" />
              </span>
              <div className="relative max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
                  <Clock className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
                  Guided onboarding
                </span>
                <h2 className="mt-5 font-serif text-3xl font-black leading-tight text-white sm:text-4xl md:text-5xl">
                  Ready to run your school differently?
                </h2>
                <p className="mt-4 text-base font-medium leading-relaxed text-white/85 sm:text-lg">
                  Register your school in a few guided steps. Detailed setup can wait until your
                  account is approved.
                </p>
              </div>
              <div className="relative mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
                <Button href="/register" variant="secondary" size="lg" className="w-full !text-primary sm:w-auto">
                  Register your school
                  <ArrowRight className="h-5 w-5" strokeWidth={2.5} aria-hidden />
                </Button>
                <Button
                  href="/login"
                  variant="ghost"
                  size="lg"
                  className="w-full !text-white hover:!bg-white/15 hover:!text-white sm:w-auto"
                >
                  Sign in
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative mt-6 px-3 pb-4 sm:px-6 sm:pb-6">
        <div className="mx-auto max-w-5xl rounded-[36px] border border-white/80 bg-white/60 px-5 py-10 shadow-clay-card backdrop-blur-xl sm:rounded-[44px] sm:px-10">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#C4B5FD] to-[#7C3AED] p-2 shadow-clay-button">
                  <Image src="/logo-mark.png" alt="" width={28} height={32} className="h-[26px] w-auto brightness-0 invert" />
                </span>
                <span className="font-serif text-xl font-black tracking-tight text-ink">Decimal</span>
              </div>
              <p className="mt-4 max-w-xs text-sm font-medium leading-relaxed text-muted">
                The school management platform for Kenyan competency-based education. Operations,
                academics and timetabling in one calm place.
              </p>
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold text-muted shadow-clay-soft">
                <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#F9A8D4] to-[#DB2777]" aria-hidden />
                Nairobi, Kenya
              </p>
            </div>
            <div>
              <p className="font-serif text-xs font-extrabold uppercase tracking-wider text-ink">Platform</p>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted">
                {["School operations", "CBE academics", "Fees & M-Pesa", "Timetables", "Offline sync"].map((item) => (
                  <li key={item}>
                    <a href="#platform" className="transition-colors hover:text-primary">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-serif text-xs font-extrabold uppercase tracking-wider text-ink">For schools</p>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted">
                <li><Link href="/register" className="transition-colors hover:text-primary">Register a school</Link></li>
                <li><Link href="/login" className="transition-colors hover:text-primary">Sign in</Link></li>
                <li><Link href="/dashboard" className="transition-colors hover:text-primary">Principal portal</Link></li>
                <li><Link href="/teacher" className="transition-colors hover:text-primary">Teacher portal</Link></li>
                <li><Link href="/parent" className="transition-colors hover:text-primary">Parent portal</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-serif text-xs font-extrabold uppercase tracking-wider text-ink">Company</p>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted">
                {["About", "Privacy", "Terms", "Contact"].map((item) => (
                  <li key={item}>
                    <a href="#" className="transition-colors hover:text-primary">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-3 border-t border-white/80 pt-6 text-xs font-medium text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Decimal. Built for Kenyan schools.</p>
            <p className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#6EE7B7] to-[#059669]" aria-hidden />
              CBE · 2-6-3-3-3 · NEMIS-ready
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
