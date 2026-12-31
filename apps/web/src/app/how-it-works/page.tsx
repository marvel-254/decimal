import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  Check,
  ClipboardList,
  FileBarChart2,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Rocket,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { MarketingShell } from "@/components/layout/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import { CtaBand } from "@/components/marketing/CtaBand";
import { Button } from "@/components/ui/Button";
import { createMetadata } from "@/lib/seo";
import { DOCS_URL, SITE_URL } from "@/lib/site";

export const metadata: Metadata = createMetadata({
  title: "How it works",
  description:
    "See how Decimal works step by step — register your school, configure classes and staff, take attendance, track CBE mastery, manage fees and timetables, then read the full documentation.",
  path: "/how-it-works",
  keywords: [
    "how Decimal works",
    "CBE school management workflow",
    "school software onboarding Kenya",
    "Decimal documentation",
  ],
});

const steps = [
  {
    n: "01",
    icon: Rocket,
    title: "Register your school",
    body: "Complete one guided form with your school name, county, education level, principal details and contact information. Decimal creates your school workspace and signs you straight in.",
    points: ["School profile and settings", "Principal account with secure password hashing", "Ready-to-use workspace in minutes"],
    orb: "from-[#60A5FA] to-[#2563EB]",
  },
  {
    n: "02",
    icon: Settings2,
    title: "Shape your school structure",
    body: "Set up your classes, streams, learning areas, staff and roles. Decimal uses the 2-6-3-3-3 CBE structure and supports senior school pathways so your records match how your school is organised.",
    points: ["Classes, streams and pathways", "Staff roles and access", "Fee structures and term setup"],
    orb: "from-[#C4B5FD] to-[#7C3AED]",
  },
  {
    n: "03",
    icon: CalendarCheck,
    title: "Run the daily school day",
    body: "Take attendance registers on any device, record fees and reconcile M-Pesa payments, publish timetables and send announcements to the right guardians or staff.",
    points: ["Daily and lesson attendance", "M-Pesa STK Push and payment tracking", "Targeted announcements and alerts"],
    orb: "from-[#F9A8D4] to-[#DB2777]",
  },
  {
    n: "04",
    icon: GraduationCap,
    title: "Track CBE learning and mastery",
    body: "Map learning areas, strands and sub-strands, record EE / ME / AE / BE rubric assessments, collect digital portfolio evidence and generate CBE report cards.",
    points: ["Continuous strand-based mastery", "Digital learner portfolios", "Term results and report cards"],
    orb: "from-[#6EE7B7] to-[#059669]",
  },
  {
    n: "05",
    icon: FileBarChart2,
    title: "Review, report and plan ahead",
    body: "Use dashboards and reports to spot attendance concerns, fee arrears, workload gaps and timetable conflicts. Each role sees the view that matters to their work.",
    points: ["Principal command centre", "Teacher and finance workspaces", "Parent progress and fees portal"],
    orb: "from-[#FCD34D] to-[#D97706]",
  },
];

const roles = [
  { role: "Principal", icon: LayoutDashboard, body: "Attendance, fees, academics, staff and timetables in one command centre." },
  { role: "Teacher", icon: BookOpen, body: "Today's lessons, quick attendance, marks entry and workload." },
  { role: "Finance & office", icon: Wallet, body: "Focused workspaces for bursars, admissions officers and the front office." },
  { role: "Parent", icon: Users, body: "A calm view of each child's attendance, fees, competency progress and school messages." },
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How Decimal works for Kenyan CBE schools",
  description:
    "Register your school, configure classes and staff, run daily operations, track CBE mastery and review reports in Decimal.",
  url: `${SITE_URL}/how-it-works`,
  totalTime: "PT30M",
  step: steps.map((step, index) => ({
    "@type": "HowToStep",
    position: index + 1,
    name: step.title,
    text: step.body,
    url: `${SITE_URL}/how-it-works#step-${index + 1}`,
  })),
};

export default function HowItWorksPage() {
  return (
    <MarketingShell>
      <PageHero
        eyebrow="How it works"
        title="From registration to a calmer school day."
        description="Decimal is designed to get your school running quickly, then grow with you. Here is the complete journey — and when you want the detail, the full documentation lives at decimal.omixsystems.store/docs."
      >
        <Button href={DOCS_URL} variant="primary" target="_blank" rel="noopener noreferrer">
          <BookOpen className="h-4 w-4" aria-hidden />
          Open documentation
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Button>
        <Button href="/register" variant="secondary">
          Register your school
        </Button>
      </PageHero>

      <section className="relative pb-16 pt-4 sm:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">Five clear stages</p>
            <h2 className="mt-3 font-serif text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl">
              A guided path from setup to insight.
            </h2>
            <p className="mt-4 text-base font-medium leading-relaxed text-muted sm:text-lg">
              You do not need to configure everything on day one. Start with your school profile,
              then switch on modules as your team settles in.
            </p>
          </div>

          <div className="relative mt-14 space-y-6">
            <span className="pointer-events-none absolute left-[27px] top-10 hidden h-[calc(100%-5rem)] w-0.5 rounded-full bg-gradient-to-b from-[#A78BFA] via-[#F9A8D4] to-[#FCD34D] sm:block" aria-hidden />
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.n}
                  id={`step-${index + 1}`}
                  className="group relative grid gap-5 sm:grid-cols-[56px_1fr] sm:gap-7"
                >
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] font-serif text-sm font-black text-white shadow-clay-button ring-4 ring-surface sm:mx-auto">
                    {step.n}
                  </div>
                  <div className="card card-hover bg-white/75 p-6 sm:p-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${step.orb} text-white shadow-clay-button`}>
                          <Icon className="h-6 w-6" strokeWidth={2.4} aria-hidden />
                        </span>
                        <h3 className="font-serif text-2xl font-extrabold text-ink">{step.title}</h3>
                      </div>
                      <span className="w-fit rounded-full bg-surface px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-muted shadow-clay-pressed-sm">
                        Stage {index + 1} of 5
                      </span>
                    </div>
                    <p className="mt-4 max-w-2xl text-base font-medium leading-relaxed text-muted">{step.body}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {step.points.map((point) => (
                        <li
                          key={point}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-2 text-xs font-bold text-ink shadow-clay-soft"
                        >
                          <Check className="h-3.5 w-3.5 text-[#059669]" strokeWidth={3} aria-hidden />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative pb-16 sm:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="card bg-white/75 p-7 sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">One platform, every role</p>
              <h2 className="mt-3 font-serif text-2xl font-black leading-tight text-ink sm:text-3xl">
                Everyone gets the view they need.
              </h2>
              <div className="mt-6 space-y-3">
                {roles.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.role} className="flex items-start gap-3.5 rounded-[24px] bg-white/85 p-4 shadow-clay-soft">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C4B5FD] to-[#7C3AED] text-white shadow-clay-button">
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <div>
                        <p className="font-serif text-base font-extrabold text-ink">{item.role}</p>
                        <p className="mt-1 text-sm font-medium leading-relaxed text-muted">{item.body}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#DB2777] p-7 text-white shadow-clay-deep sm:p-9">
                <span className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/15 blur-2xl" aria-hidden />
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden />
                  Full documentation
                </span>
                <h2 className="relative mt-4 font-serif text-2xl font-black leading-tight">
                  Want the complete reference?
                </h2>
                <p className="relative mt-3 text-sm font-medium leading-relaxed text-white/85 sm:text-base">
                  The documentation covers every module, role, data practice and integration — from
                  learner records and CBE rubrics to M-Pesa fees and timetabling.
                </p>
                <a
                  href={DOCS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative mt-6 inline-flex items-center gap-2 rounded-[20px] bg-white px-5 py-3.5 text-sm font-bold text-primary shadow-clay-button transition-all hover:-translate-y-0.5"
                >
                  <BookOpen className="h-4 w-4" aria-hidden />
                  Go to decimal.omixsystems.store/docs
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
                <p className="relative mt-3 text-xs font-medium text-white/70">
                  Opens the full Decimal documentation page.
                </p>
              </div>

              <div className="card bg-white/75 p-7 sm:p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6EE7B7] to-[#059669] text-white shadow-clay-button">
                  <ShieldCheck className="h-5 w-5" aria-hidden />
                </span>
                <h2 className="mt-4 font-serif text-xl font-extrabold text-ink">Built for Kenyan schools</h2>
                <p className="mt-2 text-sm font-medium leading-relaxed text-muted">
                  Decimal is designed around Kenya&apos;s CBE curriculum, NEMIS identifiers, M-Pesa
                  payments and the realities of school teams working across multiple devices.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {["CBE 2-6-3-3-3", "NEMIS UPI & LAN", "M-Pesa Daraja", "Role-based access"].map((tag) => (
                    <span key={tag} className="rounded-full bg-white/85 px-3 py-1.5 text-xs font-bold text-muted shadow-clay-soft">
                      {tag}
                    </span>
                  ))}
                </div>
                <Link href="/docs" className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-dark">
                  Browse the documentation page
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative pb-16 sm:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="clay-panel p-7 sm:p-9">
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { icon: ClipboardList, title: "Start with one thing", body: "Take attendance or add your first learners — value on day one." },
                { icon: CalendarCheck, title: "Bring the team in", body: "Invite staff to focused portals once your structure is ready." },
                { icon: MessageSquare, title: "Keep parents close", body: "Share attendance, fees and progress through the parent portal." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="rounded-[26px] bg-white/80 p-5 shadow-clay-soft">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F9A8D4] to-[#DB2777] text-white shadow-clay-button">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <h3 className="mt-4 font-serif text-lg font-extrabold text-ink">{item.title}</h3>
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-muted">{item.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title="See how Decimal fits your school."
        description="Register your school to start exploring, or open the full documentation for a detailed tour of every module."
        primaryLabel="Register your school"
        secondaryLabel="Open the docs at decimal.omixsystems.store/docs"
        secondaryHref={DOCS_URL}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </MarketingShell>
  );
}
