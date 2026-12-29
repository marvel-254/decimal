import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Clock, GraduationCap, ShieldCheck } from "lucide-react";
import { AuthProvider } from "@/hooks/useAuth";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthProvider>
      <LoginPageContent />
    </AuthProvider>
  );
}

function LoginPageContent() {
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
            <p className="text-sm font-semibold text-white">Your school, one place.</p>
            <p className="mt-1 text-xs text-slate-400">Built for public and private schools running CBE or dual-curriculum.</p>
          </div>
          <p className="mt-6 text-xs text-slate-500">
            Role-based access · Kenyan data protection aligned.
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
              <Link href="/" className="text-sm text-muted hover:text-ink">Home</Link>
            </div>

            <LoginForm />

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
