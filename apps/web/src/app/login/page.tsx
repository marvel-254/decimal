import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, GraduationCap, LayoutDashboard, ShieldCheck } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Sign in" };

const portals = [
  { label: "Principal", href: "/dashboard", description: "School command centre" },
  { label: "Teacher", href: "/teacher", description: "Today's lessons & tasks" },
  { label: "Parent", href: "/parent", description: "Child progress & fees" },
  { label: "Super Admin", href: "/super-admin", description: "Platform oversight" },
];

export default function LoginPage() {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_0.95fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-ink lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 bg-draft-grid opacity-60" aria-hidden />
        <div className="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-primary/30 blur-3xl" aria-hidden />
        <div className="relative p-10 xl:p-14">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-white p-1">
              <Image src="/logo-mark.png" alt="" width={32} height={36} className="h-8 w-auto" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">Decimal</span>
          </Link>

          <div className="mt-20 max-w-lg">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-blue-100">
              <GraduationCap className="h-3.5 w-3.5 text-accent" aria-hidden />
              Kenyan CBE school management
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-white xl:text-5xl">
              Your school&apos;s command centre.
            </h1>
            <p className="mt-5 text-base leading-7 text-slate-300">
              Attendance, fees, academics, staff and timetables — one calm place that tells you
              what needs attention today.
            </p>
          </div>
        </div>

        <div className="relative p-10 xl:p-14">
          <div className="max-w-md rounded-xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
            <p className="text-sm font-semibold text-white">Good morning, Grace</p>
            <p className="mt-1 text-xs text-slate-400">
              Green Valley Academy · Term 1, 2026
            </p>
            <div className="mt-4 space-y-2.5">
              {[
                "12 students need attendance follow-up",
                "8 fee accounts are overdue",
                "3 admission applications await review",
              ].map((item, i) => (
                <div key={item} className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-ink/40 px-3 py-2">
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      i === 2 ? "bg-amber-400" : "bg-red-400"
                    }`}
                    aria-hidden
                  />
                  <span className="text-xs text-slate-200">{item}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
                Synced just now
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                Role-based access
              </span>
            </div>
          </div>
          <p className="mt-6 text-xs text-slate-500">
            Built for public and private schools running CBE or dual-curriculum.
          </p>
        </div>
      </aside>

      {/* Auth panel */}
      <main className="flex flex-col">
        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link href="/" className="inline-flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md border border-line bg-white">
                  <Image src="/logo-mark.png" alt="" width={28} height={32} className="h-7 w-auto" />
                </span>
                <span className="text-[17px] font-bold tracking-tight text-ink">Decimal</span>
              </Link>
              <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Home
              </Link>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-ink">Welcome back</h2>
            <p className="mt-1.5 text-sm text-muted">
              Sign in to your Decimal school account.
            </p>

            <div className="mt-8">
              <GoogleSignInButton />
            </div>

            <div className="mt-6 rounded-lg border border-line bg-slate-50 px-4 py-3 text-xs leading-5 text-muted">
              <span className="font-semibold text-charcoal">Preview build.</span> Google sign-in is
              wired to a demo session so you can explore the redesigned portals before OAuth
              credentials are connected.
            </div>

            <div className="mt-8 border-t border-line pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-muted">
                Explore the portals
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {portals.map((portal) => (
                  <Link
                    key={portal.href}
                    href={portal.href}
                    className="group rounded-lg border border-line bg-white p-3 transition-colors hover:border-primary/40 hover:bg-primary-soft/40"
                  >
                    <span className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-ink">{portal.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted">{portal.description}</span>
                  </Link>
                ))}
              </div>
            </div>

            <p className="mt-8 text-center text-sm text-muted">
              Don&apos;t have a school account?{" "}
              <Link href="/register" className="font-semibold text-primary hover:text-primary-dark">
                Register your school
              </Link>
            </p>
          </div>
        </div>

        <footer className="border-t border-line px-4 py-4 text-center text-xs text-muted sm:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>© 2026 Decimal</span>
            <a href="#" className="hover:text-ink">Terms</a>
            <a href="#" className="hover:text-ink">Privacy</a>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden />
              Kenyan data protection aligned
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
}
