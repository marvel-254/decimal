import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { LandingHeader } from "@/components/marketing/LandingHeader";
import { Button } from "@/components/ui/Button";

const capabilities = [
  {
    title: "Students & NEMIS records",
    body: "Admissions, streams, UPI and LAN identifiers, guardian links, transfers and lifecycle history in one learner record.",
    points: ["Admissions workflow", "Bulk CSV import", "UPI & LAN tracking"],
  },
  {
    title: "CBE academics",
    body: "Map KICD learning areas, strands and sub-strands, then record mastery with EE, ME, AE and BE rubrics.",
    points: ["2-6-3-3-3 structure", "Digital portfolios", "CBE report cards"],
  },
  {
    title: "Attendance & security",
    body: "Take daily or lesson registers on any device. Flag chronic absence and notify guardians the moment it matters.",
    points: ["Offline registers", "Gate check-in", "Absence alerts"],
  },
  {
    title: "Fees & M-Pesa",
    body: "Set termly fee structures, reconcile M-Pesa STK and C2B payments, and issue digital receipts automatically.",
    points: ["Fee structures", "STK Push", "Receipts & arrears"],
  },
  {
    title: "Communication",
    body: "Reach the right guardians and staff with targeted announcements, in-app messages and Kiswahili-ready templates.",
    points: ["Announcements", "Targeted groups", "Notification centre"],
  },
  {
    title: "Timetables & office",
    body: "Generate conflict-free timetables for classes, teachers and rooms with constraint weights that reflect your school.",
    points: ["Constraint engine", "Teacher workload", "Export .fet / CSV"],
  },
];

const roles = [
  {
    title: "Super Admin",
    description: "Platform health, schools needing attention, subscriptions and audit.",
    href: "/super-admin",
  },
  {
    title: "Principal",
    description: "One command centre for attendance, fees, academics, staff and timetables.",
    href: "/dashboard",
  },
  {
    title: "Teacher",
    description: "Today's lessons, fast attendance, marks entry and workload.",
    href: "/teacher",
  },
  {
    title: "Finance & staff",
    description: "Focused workspaces for bursars, admissions officers and the front office.",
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
    <div className="min-h-screen bg-surface text-ink">
      <LandingHeader />

      <main>
        {/* Hero */}
        <section className="section-canvas border-b border-line py-24 sm:py-32 lg:py-40">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-1 text-xs font-semibold text-muted">
              <span className="flex h-5 w-5 items-center justify-center overflow-hidden rounded-sm border border-line bg-white">
                <Image src="/logo-mark.png" alt="" width={16} height={18} className="h-4 w-auto" />
              </span>
              Built for Kenya's CBE schools
            </div>
            <h1 className="mt-6 font-serif text-[3rem] font-bold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[4rem] lg:text-[5rem]">
              Run your school with clarity.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-charcoal sm:text-lg">
              Administration, academics, attendance, finance, admissions, communication and
              constraint-based timetabling in one connected platform — so you always know what
              needs attention today.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Button href="/register" variant="primary" size="lg" className="w-full sm:w-auto">
                Register your school
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              <Button href="/login" variant="secondary" size="lg" className="w-full sm:w-auto">
                Sign in
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
              {["Guided setup", "Works offline", "All roles included"].map((item) => (
                <span key={item} className="relative">
                  {item}
                  {item !== "All roles included" && (
                    <span className="absolute -right-3 top-1/2 -translate-y-1/2 w-px h-3 bg-line" aria-hidden />
                  )}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Platform — bento grid */}
        <section id="platform" className="section-canvas border-b border-line py-24 sm:py-32 lg:py-40">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between max-w-2xl">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">Everything your school runs on</p>
                <h2 className="mt-2 font-serif text-3xl font-bold leading-[1.15] tracking-tight text-ink sm:text-4xl">
                  One platform, from admission to graduation.
                </h2>
                <p className="mt-4 text-base leading-7 text-charcoal">
                  Replace scattered spreadsheets, paper registers and disconnected messages with one
                  coherent record of the school.
                </p>
              </div>
            </div>

            <div className="mt-14 grid gap-[1px] overflow-hidden rounded-md border border-line bg-line">
              {capabilities.map((cap) => (
                <article
                  key={cap.title}
                  className="flex flex-col bg-white p-8 sm:p-10"
                >
                  <h3 className="text-[16px] font-semibold tracking-tight text-ink">{cap.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-charcoal">{cap.body}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {cap.points.map((point) => (
                      <li
                        key={point}
                        className="rounded-md border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-muted"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
              <span className="font-medium text-charcoal">Also included:</span>
              {["Staff & TPAD", "Payroll & statutory", "Reports", "Library & inventory", "Boarding", "Transport"].map((item) => (
                <span key={item} className="relative">
                  {item}
                  {item !== "Transport" && (
                    <span className="absolute -right-3 top-1/2 -translate-y-1/2 w-px h-3 bg-line" aria-hidden />
                  )}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Roles */}
        <section id="roles" className="section-canvas border-b border-line py-24 sm:py-32 lg:py-40">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between max-w-2xl">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">One platform, built around every role</p>
                <h2 className="mt-2 font-serif text-3xl font-bold leading-[1.15] tracking-tight text-ink sm:text-4xl">
                  Each person sees exactly what they need.
                </h2>
                <p className="mt-4 text-base leading-7 text-charcoal">
                  The same design system, shaped into focused portals for the people who keep the
                  school running.
                </p>
              </div>
              <Button href="/login" variant="secondary">
                Sign in to your portal
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
            </div>

            <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {roles.map((role) => (
                <Link
                  key={role.title}
                  href={role.href}
                  className="group flex flex-col rounded-md border border-line bg-white p-7 hover:border-primary hover:bg-surface transition-colors duration-200"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-surface border border-line text-primary">
                    <span className="h-4 w-4 text-[12px] font-bold">{role.title.charAt(0)}</span>
                  </span>
                  <h3 className="mt-5 text-[15px] font-semibold text-ink">{role.title}</h3>
                  <p className="mt-2 flex-1 text-[13px] leading-5 text-charcoal">{role.description}</p>
                  <span className="mt-auto inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-primary">
                    Preview portal
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section-canvas py-24 sm:py-32 lg:py-40">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-lg border border-line bg-white px-8 py-12 sm:px-12 sm:py-16">
              <div className="max-w-xl">
                <h2 className="font-serif text-3xl font-bold leading-[1.15] tracking-tight text-ink sm:text-4xl">
                  Ready to run your school differently?
                </h2>
                <p className="mt-4 text-base leading-7 text-charcoal">
                  Register your school in a few guided steps. Detailed setup can wait until your
                  account is approved.
                </p>
              </div>
              <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center lg:mt-0">
                <Button href="/register" variant="primary" size="lg" className="w-full sm:w-auto">
                  Register your school
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
                <Button href="/login" variant="secondary" size="lg" className="w-full sm:w-auto">
                  Sign in
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr] py-12">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md border border-line bg-white">
                  <Image src="/logo-mark.png" alt="" width={26} height={30} className="h-[26px] w-auto" />
                </span>
                <span className="text-[15px] font-bold tracking-tight text-ink">Decimal</span>
              </div>
              <p className="mt-3 max-w-xs text-sm leading-6 text-charcoal">
                The school management platform for Kenyan competency-based education. Operations,
                academics and timetabling in one calm place.
              </p>
              <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted">
                <span className="h-3.5 w-3.5 rounded-full border border-line" aria-hidden />
                Nairobi, Kenya
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">Platform</p>
              <ul className="mt-3 space-y-2 text-sm text-charcoal">
                {["School operations", "CBE academics", "Fees & M-Pesa", "Timetables", "Offline sync"].map((item) => (
                  <li key={item}><a href="#platform" className="hover:text-primary">{item}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">For schools</p>
              <ul className="mt-3 space-y-2 text-sm text-charcoal">
                <li><Link href="/register" className="hover:text-primary">Register a school</Link></li>
                <li><Link href="/login" className="hover:text-primary">Sign in</Link></li>
                <li><Link href="/dashboard" className="hover:text-primary">Principal portal</Link></li>
                <li><Link href="/teacher" className="hover:text-primary">Teacher portal</Link></li>
                <li><Link href="/parent" className="hover:text-primary">Parent portal</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">Company</p>
              <ul className="mt-3 space-y-2 text-sm text-charcoal">
                <li><a href="#" className="hover:text-primary">About</a></li>
                <li><a href="#" className="hover:text-primary">Privacy</a></li>
                <li><a href="#" className="hover:text-primary">Terms</a></li>
                <li><a href="#" className="hover:text-primary">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-line">
            <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
              <p>© 2026 Decimal. Built for Kenyan schools.</p>
              <p className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded-full border border-line" aria-hidden />
                CBE · 2-6-3-3-3 · NEMIS-ready
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
