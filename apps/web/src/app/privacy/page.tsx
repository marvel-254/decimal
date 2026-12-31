import type { Metadata } from "next";
import Link from "next/link";
import { Database, FileText, Lock, MessageCircle, Share2, ShieldCheck, UserCheck, Users } from "lucide-react";
import { MarketingShell } from "@/components/layout/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import { SocialLinks } from "@/components/marketing/SocialLinks";
import { createMetadata } from "@/lib/seo";
import { CONTACT_PHONE_DISPLAY, SITE_LOCATION, SITE_URL, WHATSAPP_URL } from "@/lib/site";

export const metadata: Metadata = createMetadata({
  title: "Privacy Policy",
  description:
    "How Decimal collects, uses, stores and protects personal data for Kenyan schools, staff, parents and learners.",
  path: "/privacy",
  keywords: ["Decimal privacy policy", "school data protection Kenya", "Kenya Data Protection Act"],
});

const sections = [
  {
    id: "overview",
    icon: FileText,
    title: "Overview",
    body: (
      <>
        <p>
          This privacy policy explains how Decimal (&quot;we&quot;, &quot;us&quot;) handles personal
          data when schools and their staff register for and use the Decimal school management
          platform at <strong>{SITE_URL.replace("https://", "")}</strong>.
        </p>
        <p>
          Decimal is built and operated from {SITE_LOCATION}. Schools use Decimal to keep learner,
          staff, attendance, academic, financial and communication records. The school remains
          responsible for the records it enters; we process those records to provide the service.
        </p>
      </>
    ),
  },
  {
    id: "data-we-collect",
    icon: Database,
    title: "Information we collect",
    body: (
      <>
        <ul>
          <li>
            <strong>Account details:</strong> names, email addresses, phone numbers, role and
            organisation details for staff and administrators who register or sign in.
          </li>
          <li>
            <strong>School information:</strong> school name, slug, county, school type, education
            level, contact numbers, email addresses and any notes provided during registration.
          </li>
          <li>
            <strong>School records:</strong> learner, guardian, staff, attendance, assessment,
            fee, timetable and communication data entered by the school while using the platform.
          </li>
          <li>
            <strong>Session and technical data:</strong> a signed <code>decimal_session</code>{" "}
            cookie used to keep you signed in, plus basic request information such as IP address and
            timestamps used for security and rate limiting.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use",
    icon: Users,
    title: "How we use information",
    body: (
      <>
        <p>We use personal data to:</p>
        <ul>
          <li>Create and manage school accounts and user sessions.</li>
          <li>Provide, secure and improve the Decimal platform and its features.</li>
          <li>Respond to support requests, inquiries and messages you send us.</li>
          <li>Prevent abuse, investigate errors and maintain service reliability.</li>
          <li>Meet legal and regulatory obligations that apply to us.</li>
        </ul>
        <p>
          We do not sell personal data, and we do not use school records for advertising.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    icon: Share2,
    title: "How information is shared",
    body: (
      <>
        <p>
          We share data only as needed to operate Decimal. This includes infrastructure providers
          that host the application and database, and service providers a school chooses to connect
          (for example payment or messaging integrations).
        </p>
        <p>
          We may also disclose information if required by law, or to protect the rights, safety and
          security of Decimal, our users or the public. Access to school records is limited to
          authorised users of that school and the technical team operating the platform.
        </p>
      </>
    ),
  },
  {
    id: "storage-security",
    icon: ShieldCheck,
    title: "Storage and security",
    body: (
      <>
        <p>
          Decimal uses a managed PostgreSQL database and applies technical measures to protect data,
          including hashed passwords, signed session cookies, role-based access rules and encrypted
          connections to the database.
        </p>
        <p>
          No online service can guarantee absolute security. If you believe an account or record has
          been compromised, contact us immediately using the details below so we can investigate.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    icon: Lock,
    title: "Retention and deletion",
    body: (
      <>
        <p>
          We keep school and account data while the school&apos;s account is active, or as long as
          needed to provide the service and meet legal obligations. Schools can request deletion or
          correction of account details by contacting us.
        </p>
        <p>
          Learner records are managed by the school. If you are a parent or learner who wants to
          access or correct a school record, please contact your school first.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    icon: UserCheck,
    title: "Your choices and rights",
    body: (
      <>
        <p>
          Under Kenya&apos;s Data Protection Act, 2019, individuals may have rights to be informed
          about, access, correct or delete their personal data, and to object to certain processing.
          To make a request, contact us using the details below. We may need to verify your identity
          and, for school records, refer the request to the relevant school.
        </p>
        <p>
          You can control non-essential cookies through your browser. The session cookie is
          necessary to stay signed in.
        </p>
      </>
    ),
  },
  {
    id: "children",
    icon: Users,
    title: "Children's data",
    body: (
      <p>
        Decimal is used by schools and is not directed at children to create accounts directly.
        Learner information is entered and managed by authorised school staff. Schools are
        responsible for having the appropriate permissions and notices in place for the learner
        data they record.
      </p>
    ),
  },
  {
    id: "changes",
    icon: FileText,
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy as Decimal evolves. We will post the updated version on this page
        with a new &quot;last updated&quot; date. Significant changes will be communicated to
        registered schools where appropriate.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <MarketingShell>
      <PageHero
        eyebrow="Privacy"
        title="Your school's data, handled with care."
        description="A plain-language summary of what Decimal collects, why we collect it, how it is protected and how you can reach us about it."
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
                <nav className="mt-4 space-y-1.5" aria-label="Privacy policy sections">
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
                    <div className="prose-decimal mt-4 space-y-3 text-sm font-medium leading-relaxed text-muted sm:text-base">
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
                  <h2 className="font-serif text-2xl font-extrabold">Questions about privacy?</h2>
                </div>
                <p className="mt-4 text-base font-medium leading-relaxed text-white/85">
                  Contact the Decimal team in {SITE_LOCATION} on WhatsApp at{" "}
                  <span className="font-bold text-white">{CONTACT_PHONE_DISPLAY}</span>. You can also
                  read our <Link href="/terms" className="font-bold text-white underline decoration-white/50 underline-offset-4">Terms of Use</Link>{" "}
                  or <Link href="/contact" className="font-bold text-white underline decoration-white/50 underline-offset-4">contact page</Link>.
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
            name: "Privacy Policy",
            url: `${SITE_URL}/privacy`,
            description:
              "How Decimal collects, uses, stores and protects personal data for Kenyan schools, staff, parents and learners.",
            isPartOf: { "@id": `${SITE_URL}/#website` },
            dateModified: "2026-12-31",
          }).replace(/</g, "\\u003c"),
        }}
      />
    </MarketingShell>
  );
}
