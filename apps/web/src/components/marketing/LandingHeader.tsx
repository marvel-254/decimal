"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const links = [
  { label: "Platform", href: "/#platform" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Docs", href: "/docs" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function LandingHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-5">
      <div className="mx-auto max-w-5xl rounded-[28px] border border-white/80 bg-white/70 shadow-clay-card backdrop-blur-xl sm:rounded-[36px]">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:h-20 sm:px-7">
          <Link href="/" className="flex items-center gap-3" aria-label="Decimal home">
            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#C4B5FD] to-[#7C3AED] p-2 shadow-clay-button">
              <Image src="/logo-mark.png" alt="" width={30} height={34} className="h-[28px] w-auto brightness-0 invert" priority />
            </span>
            <span className="font-serif text-xl font-black tracking-tight text-ink sm:text-2xl">Decimal</span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
            {links.map((link) => {
              const active = link.href === pathname;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-bold transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/10 hover:text-primary",
                    active ? "bg-primary/10 text-primary" : "text-ink",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <Button href="/login" variant="ghost" size="sm">
              Sign in
            </Button>
            <Button href="/register" variant="primary" size="sm">
              Register your school
            </Button>
          </div>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-ink shadow-clay-button transition-transform active:scale-90 lg:hidden"
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div className="border-t border-white/70 px-4 pb-5 pt-3 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {links.map((link) => {
                const active = link.href === pathname;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center rounded-2xl px-4 text-base font-bold hover:bg-primary/10 hover:text-primary",
                      active ? "bg-primary/10 text-primary" : "text-ink",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Button href="/login" variant="secondary" size="sm">
                Sign in
              </Button>
              <Button href="/register" variant="primary" size="sm">
                Register
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
