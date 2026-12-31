import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { SocialLinks } from "@/components/marketing/SocialLinks";
import {
  BUILDER_URL,
  CONTACT_PHONE_DISPLAY,
  SITE_LOCATION,
  WHATSAPP_URL,
} from "@/lib/site";

const productLinks = [
  { label: "Platform", href: "/#platform" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Documentation", href: "/docs" },
  { label: "Register a school", href: "/register" },
  { label: "Sign in", href: "/login" },
];

const companyLinks = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-8 px-3 pb-4 sm:px-6 sm:pb-6">
      <div className="mx-auto max-w-5xl rounded-[36px] border border-white/80 bg-white/60 px-5 py-10 shadow-clay-card backdrop-blur-xl sm:rounded-[44px] sm:px-10">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1.25fr]">
          <div>
            <Link href="/" className="flex items-center gap-3" aria-label="Decimal home">
              <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#C4B5FD] to-[#7C3AED] p-2 shadow-clay-button">
                <Image src="/logo-mark.png" alt="" width={28} height={32} className="h-[26px] w-auto brightness-0 invert" />
              </span>
              <span className="font-serif text-xl font-black tracking-tight text-ink">Decimal</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm font-medium leading-relaxed text-muted">
              School management software for Kenyan competency-based education. Bring operations,
              academics, attendance, finance and timetabling into one calm place.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold text-muted shadow-clay-soft">
              <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden />
              {SITE_LOCATION}
            </p>
          </div>

          <div>
            <p className="font-serif text-xs font-extrabold uppercase tracking-wider text-ink">Product</p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-serif text-xs font-extrabold uppercase tracking-wider text-ink">Company</p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-muted">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-serif text-xs font-extrabold uppercase tracking-wider text-ink">Get in touch</p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 text-sm font-bold text-ink shadow-clay-soft transition-all hover:-translate-y-0.5 hover:text-primary hover:shadow-clay-button"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden />
              Chat on WhatsApp
            </a>
            <p className="mt-2 text-xs font-medium text-muted">{CONTACT_PHONE_DISPLAY}</p>
            <SocialLinks className="mt-4" compact />
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/80 pt-6 text-xs font-medium text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Decimal. Built for Kenya&apos;s CBE schools.</p>
          <p className="inline-flex items-center gap-1.5">
            <span>Built by</span>
            <a
              href={BUILDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-primary transition-colors hover:text-primary-dark"
            >
              OmixSystems
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
