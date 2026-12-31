import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CircleCheck, FileText, Gavel, Handshake, MessageCircle, ShieldCheck, UserCog, Wallet } from "lucide-react";
import { MarketingShell } from "@/components/layout/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import { SocialLinks } from "@/components/marketing/SocialLinks";
import { createMetadata } from "@/lib/seo";
import { CONTACT_PHONE_DISPLAY, SITE_LOCATION, SITE_URL, WHATSAPP_URL } from "@/lib/site";

export const metadata: Metadata = createMetadata({
  title: "Terms of Use",
  description:
    "The terms that govern use of the Decimal school management platform by Kenyan schools and their authorised users.",
  path: "/terms",
  keywords: ["Decimal terms of use", "school software terms Kenya", "OmixSystems terms"],
});

const sections = [
  {
    id: "acceptance",
    icon: CircleCheck,
    title: "Acceptance of these terms",
    body: (
      <>
        <p>
          These Terms of Use govern access to and use of the Decimal platform at{" "}
          <strong>{SITE_URL.replace("https://", "")}</strong> and related services. By registering a
          school, signing in or using Decimal, you agree to these terms on behalf of yourself and
          the school you represent.
        </p>
        <p>If you do not agree with these terms, please do not use the platform.</p>
      </>
    ),
  },
  {
    id: "accounts",
    icon: UserCog,
    title: "School accounts and authorised users",
    body: (
      <>
        <ul>
          <li>
            You must provide accurate information when registering a school and keep account details
            up to date.
          </li>
          <li>
            Each user is responsible for keeping their sign-in details confidential and for
            activity carried out through their account.
          </li>
          <li>
            Schools are responsible for deciding which staff, parents and other users receive access
            and for removing access when it is no longer needed.
          </li>
          <li>
            You must tell us promptly if you believe an account has been accessed without
            permission.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "use",
    icon: BookOpen,
    title: "Acceptable use",
    body: (
      <>
        <p>Decimal may be used only for lawful school administration and education purposes. You agree not to:</p>
        <ul>
          <li>Use the platform to send spam, abuse, harassment or unlawful content.</li>
          <li>Attempt to gain unauthorised access to another school&apos;s data or to our systems.</li>
          <li>Interfere with the operation, security or availability of the platform.</li>
          <li>Copy, resell or redistribute the platform or its underlying code without permission.</li>
        </ul>
        <p>
          We may suspend access where we reasonably believe use breaches these terms or risks harm
          to the platform or other users.
        </p>
      </>
    ),
  },
  {
    id: "school-data",
    icon: ShieldCheck,
    title: "School data and privacy",
    body: (
      <>
        <p>
          Schools own the records they enter into Decimal. We process that data to operate and
          support the platform, as described in our{" "}
          <Link href="/privacy" className="font-bold text-primary hover:text-primary-dark">
            Privacy Policy
          </Link>
          .
        </p>
        <p>
          Schools are responsible for ensuring they have the right permissions and notices to record
          learner, guardian and staff information, and for using the platform in line with
          applicable law including Kenya&apos;s Data Protection Act, 2019.
        </p>
      </>
    ),
  },
  {
    id: "third-parties",
    icon: Wallet,
    title: "Third-party services and payments",
    body: (
      <>
        <p>
          Decimal can connect with services a school chooses to use, such as M-Pesa payment services
          and messaging providers. Those services are governed by their own terms, and the school is
          responsible for its accounts and configuration with those providers.
        </p>
        <p>
          Payment and fee figures shown in the platform depend on the information entered or
          reconciled by the school. Schools should continue to follow their own financial controls
          and statutory reporting obligations.
        </p>
      </>
    ),
  },
  {
    id: "availability",
    icon: Handshake,
    title: "Availability and changes",
    body: (
      <>
        <p>
          We work to keep Decimal available and reliable, but the platform is provided on an
          &quot;as available&quot; basis. Maintenance, updates or events outside our control may
          occasionally interrupt access.
        </p>
        <p>
          We may add, change or retire features over time. Where a change materially affects how
          your school uses the platform, we will make reasonable efforts to give notice.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    icon: Gavel,
    title: "Disclaimers and limitation",
    body: (
      <>
        <p>
          Decimal is a school management tool and does not replace professional, legal, financial or
          statutory advice. Schools remain responsible for decisions made using the platform and for
          verifying official reports before submission to any authority.
        </p>
        <p>
          To the extent permitted by Kenyan law, we are not liable for indirect or consequential
          losses, loss of data caused by circumstances outside our control, or issues arising from
          services operated by third parties. Nothing in these terms limits liability that cannot be
          limited by law.
        </p>
      </>
    ),
  },
  {
    id: "governing-law",
    icon: FileText,
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of Kenya. Any dispute arising from use of Decimal will
        be subject to the jurisdiction of the courts of Kenya.
      </p>
    ),
  },
  {
    id: "changes",
    icon: FileText,
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms from time to time. The latest version will always be posted on
        this page with an updated date. Continued use of Decimal after an update means you accept
        the revised terms.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <MarketingShell>
      <PageHero
        eyebrow="Terms of Use"
        title="Clear terms for using Decimal."
        description="The rules that apply when a school or authorised user accesses the Decimal platform. Written to be readable, not buried."
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-bold text-muted shadow-clay-soft">
          Last updated: 31 December 2026
        </span>
      </PageHero>

      <section className="relative pb-16 pt-2 sm:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="card bg-white/75 p-5">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">On this page</p>
                <nav className="mt-4 space-y-1.5" aria-label="Terms of use sections">
                  {sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className="block rounded-xl px-3 py-2 text-sm font-bold text-muted transition-colors hover:bg-primary/10 hover:text-primary"
                    >
                      {section.title}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>

            <div className="space-y-5">
              {sections.map((section) => {
                const Icon = section.icon;
                return (
                  <article key={section.id} id={section.id} className="card scroll-mt-28 bg-white/75 p-6 sm:p-8">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C4B5FD] to-[#7C3AED] text-white shadow-clay-button">
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <h2 className="font-serif text-xl font-extrabold text-ink sm:text-2xl">{section.title}</h2>
                    </div>
                    <div className="mt-4 space-y-3 text-sm font-medium leading-relaxed text-muted sm:text-base">
                      {section.body}
                    </div>
                  </article>
                );
              })}

              <article id="contact" className="card scroll-mt-28 bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#DB2777] p-7 text-white shadow-clay-deep sm:p-9">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white">
                    <MessageCircle className="h-5 w-5" aria-hidden />
                  </span>
                  <h2 className="font-serif text-2xl font-extrabold">Need clarification?</h2>
                </div>
                <p className="mt-4 text-base font-medium leading-relaxed text-white/85">
                  Message the Decimal team in {SITE_LOCATION} on WhatsApp at{" "}
                  <span className="font-bold text-white">{CONTACT_PHONE_DISPLAY}</span>. We are happy
                  to talk through how these terms apply to your school.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-[20px] bg-white px-5 py-3.5 text-sm font-bold text-primary shadow-clay-button transition-all hover:-translate-y-0.5"
                  >
                    <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden />
                    Message us on WhatsApp
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-[20px] bg-white/15 px-5 py-3.5 text-sm font-bold text-white transition-all hover:bg-white/25"
                  >
                    Contact page
                  </Link>
                </div>
                <div className="mt-6">
                  <SocialLinks compact />
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Terms of Use",
            url: `${SITE_URL}/terms`,
            description:
              "The terms that govern use of the Decimal school management platform by Kenyan schools and their authorised users.",
            isPartOf: { "@id": `${SITE_URL}/#website` },
            dateModified: "2026-12-31",
          }).replace(/</g, "\\u003c"),
        }}
      />
    </MarketingShell>
  );
}
