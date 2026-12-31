import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Check,
  CircleHelp,
  ClipboardList,
  Database,
  FileText,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  Lock,
  MessageCircle,
  MessageSquare,
  Rocket,
  Search,
  Settings2,
  ShieldCheck,
  Smartphone,
  Users,
  Wallet,
  Wifi,
} from "lucide-react";
import { MarketingShell } from "@/components/layout/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import { CtaBand } from "@/components/marketing/CtaBand";
import { Button } from "@/components/ui/Button";
import { createMetadata } from "@/lib/seo";
import { DOCS_URL, SITE_URL, WHATSAPP_URL } from "@/lib/site";

export const metadata: Metadata = createMetadata({
  title: "Documentation",
  description:
    "Decimal documentation: quick start, roles and portals, student and NEMIS records, CBE academics, attendance, M-Pesa fees, timetabling, payroll, communication, security and API overview.",
  path: "/docs",
  keywords: [
    "Decimal documentation",
    "Decimal school management docs",
    "CBE school software guide Kenya",
    "Decimal user guide",
  ],
  type: "article",
});

const navSections = [
  { id: "overview", label: "Overview" },
  { id: "quick-start", label: "Quick start" },
  { id: "roles", label: "Roles & portals" },
  { id: "students", label: "Students & NEMIS" },
  { id: "academics", label: "CBE academics" },
  { id: "attendance", label: "Attendance & security" },
  { id: "finance", label: "Finance & M-Pesa" },
  { id: "timetable", label: "Teaching & timetables" },
  { id: "communication", label: "Communication" },
  { id: "operations", label: "Staff, payroll & operations" },
  { id: "security", label: "Data & security" },
  { id: "api", label: "API overview" },
  { id: "faq", label: "FAQ" },
];

const quickStart = [
  {
    n: "1",
    title: "Register your school",
    body: "Open the registration page and complete the school details, county, education level and principal account. Registration creates your school workspace in one step and signs you in.",
  },
  {
    n: "2",
    title: "Set up structure",
    body: "Add classes and streams, learning areas, staff and fee structures. You can begin with the essentials and complete the rest as your term gets going.",
  },
  {
    n: "3",
    title: "Add learners",
    body: "Enrol learners individually or import a CSV register. Capture UPI and LAN identifiers, guardians and pathway details as you go.",
  },
  {
    n: "4",
    title: "Start running the term",
    body: "Take attendance, record assessments, reconcile M-Pesa payments, publish timetables and message guardians — all from the same learner record.",
  },
];

const roles = [
  { role: "Principal", scope: "School command centre: dashboard, staff, students, academics, finance, attendance, reports, settings and timetable.", icon: LayoutDashboard },
  { role: "Teacher", scope: "Today's lessons, attendance capture, marks entry, lesson plans and workload.", icon: BookOpen },
  { role: "Finance", scope: "Fee structures, invoices, M-Pesa reconciliation, payments and finance reports.", icon: Wallet },
  { role: "Admissions officer", scope: "Admissions workflow and applicant records.", icon: ClipboardList },
  { role: "Secretary", scope: "Dashboard and reporting views for the front office.", icon: FileText },
  { role: "Timetable manager", scope: "Timetable generation, review and export.", icon: CalendarDays },
  { role: "Parent", scope: "A focused portal for attendance, fees, competency progress and school messages.", icon: Users },
  { role: "Super admin", scope: "Platform-level console for school oversight and health.", icon: ShieldCheck },
];

const modules = [
  {
    id: "students",
    icon: GraduationCap,
    title: "Students & NEMIS records",
    intro:
      "A single learner record follows a student from admission to graduation, with the statutory identifiers and guardians attached.",
    points: [
      "Learner profiles with UPI and LAN identifiers",
      "Enrolment flow for creating and updating learners, plus CSV import and export",
      "Guardian links, streams, transfers and lifecycle status",
      "Pathway field supporting CBE and 8-4-4 dual-curriculum tracking",
    ],
    orb: "from-[#60A5FA] to-[#2563EB]",
  },
  {
    id: "academics",
    icon: BookOpen,
    title: "CBE academics & assessment",
    intro:
      "Plan and record competency-based learning around Kenya's 2-6-3-3-3 structure, with mastery evidence attached to each learner.",
    points: [
      "Learning areas, strands and sub-strands mapped to levels",
      "Rubric assessment using EE, ME, AE and BE performance levels",
      "Weighted term results and continuous strand-based mastery tracking",
      "Digital learner portfolios and CBE report card generation",
      "Senior school pathways for STEM, Arts and Social Sciences",
    ],
    orb: "from-[#F9A8D4] to-[#DB2777]",
  },
  {
    id: "attendance",
    icon: CalendarCheck,
    title: "Attendance & campus security",
    intro:
      "Take registers quickly on any device and follow up on absence before it becomes a pattern.",
    points: [
      "Daily and lesson registers with MORNING, LESSON and EVENING mark types",
      "Per-learner present, late, absent and excused marks saved in batches",
      "Live class rollup, attendance statistics and absence follow-up list",
      "CSV export of registers and guardian absence notifications",
      "Gate check-in, visitor management and campus security incident tools",
    ],
    orb: "from-[#6EE7B7] to-[#059669]",
  },
  {
    id: "finance",
    icon: Wallet,
    title: "Finance & M-Pesa fees",
    intro:
      "Set up termly fees, collect through M-Pesa and keep a clear trail of every payment.",
    points: [
      "Flexible fee structures and per-student invoices",
      "M-Pesa Daraja STK Push initiation and payment callback handling",
      "Payment tracking, webhook event records and reconciliation",
      "Digital receipts, arrears visibility and school finance reports",
    ],
    orb: "from-[#FCD34D] to-[#D97706]",
  },
  {
    id: "timetable",
    icon: CalendarDays,
    title: "Teaching, timetabling & planning",
    intro:
      "Move from schemes of work to a conflict-free timetable that reflects your teachers, classes and rooms.",
    points: [
      "Schemes of work and daily lesson plans",
      "Constraint-based timetable generation with a deterministic solver",
      "Import and export of .fet timetable files plus CSV exports",
      "Senior school pathway scheduling and saved timetable snapshots",
      "Teacher workload visibility and conflict review",
    ],
    orb: "from-[#C4B5FD] to-[#7C3AED]",
  },
  {
    id: "communication",
    icon: MessageSquare,
    title: "Communication & parent portal",
    intro:
      "Keep guardians and staff informed without chasing separate groups or spreadsheets.",
    points: [
      "School announcements and targeted in-app notifications",
      "Parent portal for attendance, fees, progress and messages",
      "Bulk SMS and WhatsApp messaging workflows",
      "English and Kiswahili communication support",
    ],
    orb: "from-[#7DD3FC] to-[#0284C7]",
  },
  {
    id: "operations",
    icon: Settings2,
    title: "Staff, payroll & operations",
    intro:
      "Support the people and services that keep the school running beyond the classroom.",
    points: [
      "Staff records with TSC details, roles and workload",
      "TPAD teacher appraisal tracking",
      "Payroll support for PAYE, NSSF, SHIF and Housing Levy, payslips and remittance reports",
      "Boarding, transport, library inventory, asset tracking and maintenance requests",
    ],
    orb: "from-[#FB923C] to-[#EA580C]",
  },
];

const faqs = [
  {
    q: "How do I register a new school?",
    a: "Open the Register page and complete the guided form with your school and principal details. If the school slug or email is already in use, you will see a clear message asking you to sign in or choose a different detail.",
  },
  {
    q: "What happens after registration?",
    a: "Decimal creates your school workspace, links your principal account and membership, sets up your initial organisation settings and signs you in with a secure session cookie so you can continue to the dashboard.",
  },
  {
    q: "Can one platform handle both CBE and 8-4-4 records?",
    a: "Yes. Learner records carry a pathway field so schools can track CBE pathways while keeping dual-curriculum data in the same learner record.",
  },
  {
    q: "How are payments linked to a learner?",
    a: "Fee structures and invoices are attached to learners and the school organisation. M-Pesa STK Push requests and callback events are recorded against the school so payments can be matched and reconciled.",
  },
  {
    q: "Who can see a school's data?",
    a: "Each tenant record carries an organisation ID, and application queries are filtered by the signed-in session's organisation. Role-based rules decide which pages a user can open.",
  },
  {
    q: "Where can I get help?",
    a: "Message the Decimal team on WhatsApp at +254 768 213 649 or use the contact page. We are based in Kericho, Kenya.",
  },
];

const speedFacts = [
  { label: "Curriculum", value: "CBE 2-6-3-3-3" },
  { label: "Identifiers", value: "NEMIS UPI & LAN" },
  { label: "Payments", value: "M-Pesa Daraja" },
  { label: "Access", value: "Role-based portals" },
];

export default function DocsPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: "Decimal Documentation",
        description:
          "Guide to Decimal's school management modules, roles, setup, data practices and API overview.",
        url: DOCS_URL,
        mainEntityOfPage: DOCS_URL,
        inLanguage: "en-KE",
        author: { "@type": "Organization", name: "OmixSystems", url: "https://omixsystems.store" },
        publisher: { "@id": `${SITE_URL}/#organization` },
        dateModified: "2026-12-31",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Documentation", item: DOCS_URL },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    ],
  };

  return (
    <MarketingShell>
      <PageHero
        eyebrow="Documentation"
        title="Everything you need to run Decimal."
        description="A structured guide to setting up your school, understanding each role, using the core modules and keeping learner data safe. Start at quick start, or jump to the section you need."
      >
        <Button href="/register" variant="primary">
          <Rocket className="h-4 w-4" aria-hidden />
          Register your school
        </Button>
        <Button href="/how-it-works" variant="secondary">
          How it works
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Button>
      </PageHero>

      <section className="relative pb-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {speedFacts.map((fact) => (
              <div key={fact.label} className="clay-panel p-4 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary">{fact.label}</p>
                <p className="mt-1.5 font-serif text-sm font-extrabold text-ink sm:text-base">{fact.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative pb-16 sm:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="card bg-white/75 p-5">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-primary">
                  <Search className="h-3.5 w-3.5" aria-hidden />
                  On this page
                </p>
                <nav className="mt-4 space-y-1" aria-label="Documentation sections">
                  {navSections.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="block rounded-xl px-3 py-2 text-sm font-bold text-muted transition-colors hover:bg-primary/10 hover:text-primary"
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
                <div className="mt-5 rounded-[20px] bg-gradient-to-br from-[#EDE9FE] to-[#FCE7F3] p-4">
                  <p className="font-serif text-sm font-extrabold text-ink">Need a hand?</p>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-muted">
                    Message the team on WhatsApp for onboarding or support questions.
                  </p>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-dark"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" aria-hidden />
                    Chat on WhatsApp
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>
                </div>
              </div>
            </aside>

            <div className="space-y-6">
              {/* Overview */}
              <article id="overview" className="card scroll-mt-28 bg-white/75 p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C4B5FD] to-[#7C3AED] text-white shadow-clay-button">
                    <BookOpen className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary">Section 01</p>
                    <h2 className="font-serif text-2xl font-extrabold text-ink">Overview</h2>
                  </div>
                </div>
                <p className="mt-4 text-base font-medium leading-relaxed text-muted">
                  Decimal is a Kenyan competency-based education (CBE) school management platform.
                  It brings learner records, academics, attendance, finance, staff, communication and
                  timetabling into one connected workspace, organised by school and by role.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    { icon: Smartphone, title: "Any device", body: "Use registers, portals and dashboards on phones, tablets and desktops." },
                    { icon: Wifi, title: "Offline-aware", body: "Capture work in the flow of the school day and sync when connected." },
                    { icon: Lock, title: "School-scoped", body: "Each school operates inside its own organisation boundary." },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title} className="rounded-[22px] bg-white/85 p-4 shadow-clay-soft">
                        <Icon className="h-5 w-5 text-primary" aria-hidden />
                        <p className="mt-3 font-serif text-sm font-extrabold text-ink">{item.title}</p>
                        <p className="mt-1 text-xs font-medium leading-relaxed text-muted">{item.body}</p>
                      </div>
                    );
                  })}
                </div>
              </article>

              {/* Quick start */}
              <article id="quick-start" className="card scroll-mt-28 bg-white/75 p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#60A5FA] to-[#2563EB] text-white shadow-clay-button">
                    <Rocket className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary">Section 02</p>
                    <h2 className="font-serif text-2xl font-extrabold text-ink">Quick start</h2>
                  </div>
                </div>
                <p className="mt-4 text-base font-medium leading-relaxed text-muted">
                  Get from a blank account to a working school workspace in four steps.
                </p>
                <ol className="mt-6 space-y-3">
                  {quickStart.map((step) => (
                    <li key={step.n} className="flex gap-4 rounded-[24px] bg-white/85 p-4 shadow-clay-soft sm:p-5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] font-serif text-sm font-black text-white shadow-clay-button">
                        {step.n}
                      </span>
                      <div>
                        <p className="font-serif text-base font-extrabold text-ink">{step.title}</p>
                        <p className="mt-1 text-sm font-medium leading-relaxed text-muted">{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 rounded-[22px] bg-[#EDE9FE] p-4 text-sm font-medium leading-relaxed text-ink shadow-clay-pressed-sm">
                  <strong className="font-bold text-primary">Tip:</strong> Use a school email address
                  you can access regularly. Your email and school slug are unique across Decimal, so
                  duplicates are rejected with a clear message.
                </div>
              </article>

              {/* Roles */}
              <article id="roles" className="card scroll-mt-28 bg-white/75 p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F9A8D4] to-[#DB2777] text-white shadow-clay-button">
                    <Users className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary">Section 03</p>
                    <h2 className="font-serif text-2xl font-extrabold text-ink">Roles &amp; portals</h2>
                  </div>
                </div>
                <p className="mt-4 text-base font-medium leading-relaxed text-muted">
                  Access follows the role attached to a user&apos;s school membership. Each role sees
                  the pages and tools relevant to its work.
                </p>
                <div className="mt-5 space-y-2.5">
                  {roles.map((role) => {
                    const Icon = role.icon;
                    return (
                      <div key={role.role} className="flex items-start gap-3.5 rounded-[22px] bg-white/85 p-4 shadow-clay-soft">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                          <Icon className="h-4 w-4" aria-hidden />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-ink">{role.role}</p>
                          <p className="mt-1 text-sm font-medium leading-relaxed text-muted">{role.scope}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>

              {/* Module sections */}
              {modules.map((module, index) => {
                const Icon = module.icon;
                return (
                  <article key={module.id} id={module.id} className="card scroll-mt-28 bg-white/75 p-6 sm:p-8">
                    <div className="flex items-center gap-3">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${module.orb} text-white shadow-clay-button`}>
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary">
                          Section {String(index + 4).padStart(2, "0")}
                        </p>
                        <h2 className="font-serif text-2xl font-extrabold text-ink">{module.title}</h2>
                      </div>
                    </div>
                    <p className="mt-4 text-base font-medium leading-relaxed text-muted">{module.intro}</p>
                    <ul className="mt-5 grid gap-2.5">
                      {module.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-sm font-medium leading-relaxed text-ink">
                          <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6EE7B7] to-[#059669] text-white">
                            <Check className="h-2.5 w-2.5" strokeWidth={3.5} aria-hidden />
                          </span>
                          {point}
                        </li>
                      ))}
                    </ul>
                    {module.id === "operations" && (
                      <div className="mt-5 rounded-[22px] bg-[#FEF3C7] p-4 text-sm font-medium leading-relaxed text-ink shadow-clay-pressed-sm">
                        Payroll and statutory reports support your school&apos;s finance team — always
                        confirm current rates and filing requirements with the relevant authority.
                      </div>
                    )}
                  </article>
                );
              })}

              {/* Security */}
              <article id="security" className="card scroll-mt-28 bg-white/75 p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6EE7B7] to-[#059669] text-white shadow-clay-button">
                    <ShieldCheck className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary">Section 11</p>
                    <h2 className="font-serif text-2xl font-extrabold text-ink">Data &amp; security</h2>
                  </div>
                </div>
                <div className="mt-4 space-y-3 text-base font-medium leading-relaxed text-muted">
                  <p>
                    Decimal stores data in a managed PostgreSQL database, with server routes
                    connecting over encrypted connections. School records carry an organisation
                    identifier so queries stay within the signed-in school.
                  </p>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {[
                    { icon: Lock, title: "Password security", body: "Passwords are hashed with scrypt and a random salt. Registration requires at least 8 characters." },
                    { icon: ShieldCheck, title: "Signed sessions", body: "The httpOnly decimal_session cookie is signed with HMAC-SHA256 and verified on each protected request." },
                    { icon: Users, title: "Role-based pages", body: "Page middleware checks the signed session role and redirects users away from routes outside their role." },
                    { icon: Database, title: "Tenant separation", body: "Tenant tables are organised by organisation_id, with app queries filtered to the session organisation." },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title} className="rounded-[22px] bg-white/85 p-4 shadow-clay-soft">
                        <Icon className="h-5 w-5 text-primary" aria-hidden />
                        <p className="mt-3 text-sm font-bold text-ink">{item.title}</p>
                        <p className="mt-1 text-xs font-medium leading-relaxed text-muted">{item.body}</p>
                      </div>
                    );
                  })}
                </div>
                <p className="mt-5 text-sm font-medium leading-relaxed text-muted">
                  Read the{" "}
                  <Link href="/privacy" className="font-bold text-primary hover:text-primary-dark">
                    Privacy Policy
                  </Link>{" "}
                  for how personal data is handled, and the{" "}
                  <Link href="/terms" className="font-bold text-primary hover:text-primary-dark">
                    Terms of Use
                  </Link>{" "}
                  for platform rules.
                </p>
              </article>

              {/* API */}
              <article id="api" className="card scroll-mt-28 bg-white/75 p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7DD3FC] to-[#0284C7] text-white shadow-clay-button">
                    <Database className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary">Section 12</p>
                    <h2 className="font-serif text-2xl font-extrabold text-ink">API overview</h2>
                  </div>
                </div>
                <p className="mt-4 text-base font-medium leading-relaxed text-muted">
                  The web app exposes JSON routes under <code>/api</code> for the modules above.
                  Authentication and health endpoints are the best place to start:
                </p>
                <div className="mt-5 overflow-x-auto rounded-[22px] bg-white/85 shadow-clay-soft">
                  <table className="w-full min-w-[520px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-line">
                        <th className="px-4 py-3 font-bold text-ink">Endpoint</th>
                        <th className="px-4 py-3 font-bold text-ink">Purpose</th>
                      </tr>
                    </thead>
                    <tbody className="text-muted">
                      {[
                        ["POST /api/auth/register", "Create a school, principal account and session"],
                        ["POST /api/auth/login", "Sign in and set the decimal_session cookie"],
                        ["POST /api/auth/logout", "Clear the session cookie"],
                        ["GET /api/auth/me", "Return the signed-in user session"],
                        ["GET /api/health", "Check application and database health"],
                        ["GET/POST /api/students", "List and manage learner records"],
                        ["POST /api/attendance", "Save attendance marks for a class register"],
                        ["POST /api/finance/stkpush", "Initiate an M-Pesa STK Push request"],
                        ["POST /api/finance/callback", "Receive M-Pesa payment callbacks"],
                        ["POST /api/timetable/generate", "Generate a constraint-based timetable"],
                      ].map(([endpoint, purpose]) => (
                        <tr key={endpoint} className="border-b border-line/70 last:border-0">
                          <td className="px-4 py-3 font-mono text-xs font-bold text-ink">{endpoint}</td>
                          <td className="px-4 py-3 font-medium">{purpose}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-4 text-xs font-medium leading-relaxed text-muted">
                  API routes validate the signed session where required and return JSON error bodies
                  with appropriate HTTP status codes.
                </p>
              </article>

              {/* FAQ */}
              <article id="faq" className="card scroll-mt-28 bg-white/75 p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FCD34D] to-[#D97706] text-white shadow-clay-button">
                    <CircleHelp className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary">Section 13</p>
                    <h2 className="font-serif text-2xl font-extrabold text-ink">Frequently asked questions</h2>
                  </div>
                </div>
                <div className="mt-5 space-y-3">
                  {faqs.map((faq) => (
                    <details key={faq.q} className="group rounded-[22px] bg-white/85 p-4 shadow-clay-soft">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-base font-extrabold text-ink">
                        {faq.q}
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary transition-transform group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm font-medium leading-relaxed text-muted">{faq.a}</p>
                    </details>
                  ))}
                </div>
              </article>

              <div className="clay-panel flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F9A8D4] to-[#DB2777] text-white shadow-clay-button">
                    <HeartHandshake className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-serif text-lg font-extrabold text-ink">Still have a question?</p>
                    <p className="mt-1 text-sm font-medium text-muted">
                      The team in Kericho, Kenya is one message away.
                    </p>
                  </div>
                </div>
                <Button href="/contact" variant="primary" className="shrink-0">
                  Contact support
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title="Ready to try it with your school?"
        description="Register a school workspace in a few guided steps, or reach out if you would like a walkthrough first."
        primaryLabel="Register your school"
        secondaryLabel="Talk to the team"
        secondaryHref="/contact"
        secondaryExternal={false}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </MarketingShell>
  );
}
