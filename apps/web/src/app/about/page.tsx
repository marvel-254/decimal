import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  Check,
  Compass,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { MarketingShell } from "@/components/layout/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import { CtaBand } from "@/components/marketing/CtaBand";
import { Button } from "@/components/ui/Button";
import { createMetadata } from "@/lib/seo";
import { BUILDER_URL, SITE_LOCATION, SITE_URL } from "@/lib/site";

export const metadata: Metadata = createMetadata({
  title: "About",
  description:
    "Learn about Decimal, a Kenyan CBE school management platform built in Kericho by OmixSystems for principals, teachers, bursars, parents and school teams.",
  path: "/about",
  keywords: ["about Decimal", "school management Kenya", "OmixSystems", "Kericho Kenya"],
});

const values = [
  {
    icon: Compass,
    title: "CBE-first, not retrofitted",
    body: "Decimal is shaped around the competency-based curriculum: learning areas, strands, sub-strands, mastery rubrics and senior school pathways.",
    orb: "from-[#C4B5FD] to-[#7C3AED]",
  },
  {
    icon: Sparkles,
    title: "Calm by design",
    body: "School days are busy enough. Every screen is built to answer one question quickly: what needs attention today?",
    orb: "from-[#F9A8D4] to-[#DB2777]",
  },
  {
    icon: Users,
    title: "Every role has a place",
    body: "Principals, teachers, bursars, admissions officers, secretaries, timetable managers and parents each get a focused workspace.",
    orb: "from-[#7DD3FC] to-[#0284C7]",
  },
  {
    icon: ShieldCheck,
    title: "One trustworthy record",
    body: "Learner, staff, finance and communication records live together, filtered by school so each institution keeps its own data boundary.",
    orb: "from-[#6EE7B7] to-[#059669]",
  },
];

const coverage = [
  "Learner records, admissions flow and NEMIS identifiers (UPI and LAN)",
  "CBE learning areas, strands, sub-strands and EE / ME / AE / BE rubrics",
  "Daily and lesson attendance registers with absence follow-up",
  "Fee structures, invoices, M-Pesa STK Push reconciliation and receipts",
  "Constraint-based timetabling with classes, teachers and rooms",
  "Staff records, TSC details, TPAD appraisal tracking and payroll support",
  "School announcements, parent portal and targeted communication",
  "Operations for boarding, transport, library, assets and maintenance",
];

export default function AboutPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        name: "About Decimal",
        url: `${SITE_URL}/about`,
        description:
          "Decimal is a Kenyan CBE school management platform built in Kericho by OmixSystems.",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Decimal",
        url: SITE_URL,
        logo: `${SITE_URL}/logo-mark.png`,
        description:
          "School management software for Kenyan competency-based education, built by OmixSystems.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Kericho",
          addressCountry: "KE",
        },
        parentOrganization: { "@type": "Organization", name: "OmixSystems", url: BUILDER_URL },
      },
    ],
  };

  return (
    <MarketingShell>
      <PageHero
        eyebrow="About Decimal"
        title="Built in Kericho for Kenya's CBE classrooms."
        description="Decimal is a school management platform created by OmixSystems to help Kenyan schools move from scattered paperwork to one clear, connected record — without losing the human side of school life."
      >
        <Button href="/contact" variant="primary">
          Talk to us
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Button>
        <Button href="/how-it-works" variant="secondary">
          See how it works
        </Button>
      </PageHero>

      <section className="relative pb-16 pt-4 sm:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="card bg-white/75 p-7 sm:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">Our story</p>
              <h2 className="mt-3 font-serif text-2xl font-black leading-tight text-ink sm:text-3xl">
                Software that fits how Kenyan schools actually run.
              </h2>
              <div className="mt-5 space-y-4 text-base font-medium leading-relaxed text-muted">
                <p>
                  Decimal began with a simple frustration: schools were juggling registers, spreadsheets,
                  fee books, timetable grids and messaging apps that never spoke to each other. Staff
                  spent more time copying information than acting on it.
                </p>
                <p>
                  We built Decimal as one calm workspace for the whole school. It brings admissions,
                  academics, attendance, finance, staffing, communication and timetabling together, with
                  a structure that follows Kenya&apos;s competency-based curriculum.
                </p>
                <p>
                  The platform is designed and maintained in Kericho, Kenya by{" "}
                  <a
                    href={BUILDER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-primary hover:text-primary-dark"
                  >
                    OmixSystems
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>
                  , with direct feedback from the school teams who use it.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 text-xs font-bold text-muted shadow-clay-soft">
                  <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden />
                  {SITE_LOCATION}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-2 text-xs font-bold text-muted shadow-clay-soft">
                  <Building2 className="h-3.5 w-3.5 text-primary" aria-hidden />
                  A product of OmixSystems
                </span>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#DDD6FE] via-[#EDE9FE] to-[#FBCFE8] p-6 shadow-clay-card sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#C4B5FD] to-[#7C3AED] p-2.5 shadow-clay-button">
                  <Image src="/logo-mark.png" alt="Decimal logo" width={34} height={38} className="h-8 w-auto brightness-0 invert" />
                </span>
                <div>
                  <p className="font-serif text-xl font-black text-ink">Decimal</p>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">Run your school with clarity</p>
                </div>
              </div>
              <div className="mt-7 space-y-3">
                {["CBE-aligned from the start", "One record for every learner", "Focused workspaces for every role", "Built and supported in Kenya"].map(
                  (item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-[22px] bg-white/80 px-4 py-3 text-sm font-bold text-ink shadow-clay-soft"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6EE7B7] to-[#059669] text-white">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                      </span>
                      {item}
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative pb-16 sm:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">What guides us</p>
            <h2 className="mt-3 font-serif text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl">
              Principles behind every screen.
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <article key={value.title} className="card card-hover bg-white/75 p-7 sm:p-8">
                  <span className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${value.orb} p-3 text-white shadow-clay-button`}>
                    <Icon className="h-6 w-6" strokeWidth={2.3} aria-hidden />
                  </span>
                  <h3 className="mt-5 font-serif text-xl font-extrabold text-ink">{value.title}</h3>
                  <p className="mt-2.5 text-sm font-medium leading-relaxed text-muted sm:text-base">{value.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative pb-16 sm:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="clay-panel p-7 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
              <div>
                <span className="clay-chip inline-flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] text-primary">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden />
                  What Decimal covers
                </span>
                <h2 className="mt-4 font-serif text-2xl font-black leading-tight text-ink sm:text-3xl">
                  One platform from admission to graduation.
                </h2>
                <p className="mt-3 text-sm font-medium leading-relaxed text-muted sm:text-base">
                  Every module shares the same learner and school records, so information entered once
                  is available wherever it is needed.
                </p>
                <Button href="/docs" variant="secondary" className="mt-6">
                  Explore the documentation
                </Button>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {coverage.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-[22px] bg-white/80 px-4 py-3.5 text-sm font-bold leading-snug text-ink shadow-clay-soft"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-white">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="relative pb-16 sm:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="card bg-white/75 p-7 text-center sm:p-10">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#F9A8D4] to-[#DB2777] text-white shadow-clay-button">
              <HeartHandshake className="h-7 w-7" aria-hidden />
            </span>
            <h2 className="mt-5 font-serif text-2xl font-black text-ink sm:text-3xl">
              Have a question or want to see Decimal in action?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base font-medium leading-relaxed text-muted">
              Reach the team on WhatsApp, follow our updates on social media, or register your school
              to start exploring the platform. Read our{" "}
              <Link href="/privacy" className="font-bold text-primary hover:text-primary-dark">
                privacy policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="font-bold text-primary hover:text-primary-dark">
                terms of use
              </Link>
              .
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Button href="/contact" variant="primary">
                Contact the team
              </Button>
              <Button href="/register" variant="secondary">
                Register your school
              </Button>
            </div>
          </div>
        </div>
      </section>

      <CtaBand
        title="Bring clarity to your school day."
        description="Start with a short school registration, then explore the documentation whenever you need a hand."
        secondaryLabel="Read the documentation"
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </MarketingShell>
  );
}
