import type { Metadata } from "next";
import {
  ArrowUpRight,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { MarketingShell } from "@/components/layout/MarketingShell";
import { PageHero } from "@/components/marketing/PageHero";
import { SocialLinks } from "@/components/marketing/SocialLinks";
import { Button } from "@/components/ui/Button";
import { createMetadata } from "@/lib/seo";
import {
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL,
  SITE_LOCATION,
  SITE_URL,
  SOCIAL_LINKS,
  WHATSAPP_URL,
} from "@/lib/site";

export const metadata: Metadata = createMetadata({
  title: "Contact",
  description:
    "Contact the Decimal team in Kericho, Kenya by WhatsApp or phone for school onboarding, product questions and support. Follow Decimal on Facebook, Instagram, TikTok, YouTube and LinkedIn.",
  path: "/contact",
  keywords: ["contact Decimal", "Decimal support Kenya", "WhatsApp school software", "OmixSystems Kericho"],
});

const reasons = [
  "Questions about registering your school",
  "A walkthrough of admissions, CBE academics or timetabling",
  "Help with fees, M-Pesa reconciliation or payroll modules",
  "Partnerships, feedback or support for an existing account",
];

export default function ContactPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Decimal",
    url: `${SITE_URL}/contact`,
    description:
      "Contact the Decimal team in Kericho, Kenya by WhatsApp or phone for school onboarding and support.",
    mainEntity: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Decimal",
      url: SITE_URL,
      logo: `${SITE_URL}/logo-mark.png`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Kericho",
        addressCountry: "KE",
      },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: CONTACT_PHONE_TEL,
        contactType: "customer support",
        areaServed: "KE",
        availableLanguage: ["English", "Swahili"],
      },
      sameAs: SOCIAL_LINKS.map((social) => social.href),
    },
  };

  return (
    <MarketingShell>
      <PageHero
        eyebrow="Contact"
        title="Talk to the team behind Decimal."
        description="We are based in Kericho, Kenya and happy to help with school registration, product questions, onboarding or support. WhatsApp is the quickest way to reach us."
      >
        <Button
          href={WHATSAPP_URL}
          variant="primary"
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          Chat on WhatsApp
        </Button>
        <Button href={`tel:${CONTACT_PHONE_TEL}`} variant="secondary">
          <Phone className="h-4 w-4" aria-hidden />
          {CONTACT_PHONE_DISPLAY}
        </Button>
      </PageHero>

      <section className="relative pb-16 pt-4 sm:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#DB2777] p-7 text-white shadow-clay-deep sm:rounded-[44px] sm:p-10">
              <span className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/15 blur-3xl" aria-hidden />
              <span className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-[#38BDF8]/25 blur-3xl" aria-hidden />
              <div className="relative">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
                  WhatsApp
                </span>
                <h2 className="mt-5 font-serif text-2xl font-black leading-tight sm:text-3xl">
                  Start a WhatsApp inquiry.
                </h2>
                <p className="mt-3 max-w-lg text-base font-medium leading-relaxed text-white/85">
                  Tap the button below and WhatsApp will open with a ready-made inquiry message
                  addressed to our team at <span className="font-bold text-white">{CONTACT_PHONE_DISPLAY}</span>.
                  You can edit the message before sending.
                </p>
                <div className="mt-7">
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-[20px] bg-white px-6 py-4 text-sm font-bold text-primary shadow-clay-button transition-all duration-200 hover:-translate-y-1 hover:shadow-clay-button-hover active:scale-[0.92]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden />
                    Message {CONTACT_PHONE_DISPLAY} on WhatsApp
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </div>
                <p className="mt-5 text-xs font-medium text-white/75">
                  WhatsApp link opens a chat at wa.me with a prefilled inquiry question.
                </p>
              </div>
            </div>

            <div className="card flex flex-col gap-4 bg-white/75 p-7 sm:p-8">
              <div className="flex items-start gap-4 rounded-[24px] bg-white/80 p-4 shadow-clay-soft">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6EE7B7] to-[#059669] text-white shadow-clay-button">
                  <Phone className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">Call or WhatsApp</p>
                  <a
                    href={`tel:${CONTACT_PHONE_TEL}`}
                    className="mt-1 block font-serif text-lg font-extrabold text-ink transition-colors hover:text-primary"
                  >
                    {CONTACT_PHONE_DISPLAY}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-[24px] bg-white/80 p-4 shadow-clay-soft">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C4B5FD] to-[#7C3AED] text-white shadow-clay-button">
                  <MapPin className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">Location</p>
                  <p className="mt-1 font-serif text-lg font-extrabold text-ink">{SITE_LOCATION}</p>
                  <p className="mt-1 text-xs font-medium text-muted">Serving schools across Kenya</p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-[24px] bg-white/80 p-4 shadow-clay-soft">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FCD34D] to-[#D97706] text-white shadow-clay-button">
                  <Clock className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">Best way to reach us</p>
                  <p className="mt-1 text-sm font-bold leading-snug text-ink">
                    Send a WhatsApp message with your school name and question — we&apos;ll reply from there.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative pb-16 sm:pb-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card bg-white/75 p-7 sm:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7DD3FC] to-[#0284C7] text-white shadow-clay-button">
                <Send className="h-5 w-5" aria-hidden />
              </span>
              <h2 className="mt-5 font-serif text-2xl font-extrabold text-ink">What can we help with?</h2>
              <p className="mt-2.5 text-sm font-medium leading-relaxed text-muted">
                Whether you are exploring Decimal for the first time or already running it at your
                school, reach out with any of these:
              </p>
              <ul className="mt-5 space-y-3">
                {reasons.map((reason) => (
                  <li key={reason} className="flex items-start gap-3 text-sm font-bold leading-snug text-ink">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-white">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                    </span>
                    {reason}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card bg-white/75 p-7 sm:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F9A8D4] to-[#DB2777] text-white shadow-clay-button">
                <MessageCircle className="h-5 w-5" aria-hidden />
              </span>
              <h2 className="mt-5 font-serif text-2xl font-extrabold text-ink">Follow Decimal</h2>
              <p className="mt-2.5 text-sm font-medium leading-relaxed text-muted">
                See product updates, school stories and behind-the-scenes work from the team on our
                social channels.
              </p>
              <div className="mt-6">
                <SocialLinks />
              </div>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex items-center justify-between gap-4 rounded-[24px] bg-gradient-to-br from-[#25D366] to-[#128C7E] px-5 py-4 text-sm font-bold text-white shadow-clay-button transition-all hover:-translate-y-0.5"
              >
                <span className="flex items-center gap-2.5">
                  <MessageCircle className="h-5 w-5" aria-hidden />
                  WhatsApp {CONTACT_PHONE_DISPLAY}
                </span>
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="relative pb-4">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="clay-panel flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="font-serif text-lg font-extrabold text-ink">Ready to set up your school?</p>
              <p className="mt-1 text-sm font-medium text-muted">
                Registration takes a few guided steps. Detailed setup can happen after your account is created.
              </p>
            </div>
            <Button href="/register" variant="primary" className="shrink-0">
              Register your school
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
    </MarketingShell>
  );
}
