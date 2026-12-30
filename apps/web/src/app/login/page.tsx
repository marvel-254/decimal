import type { Metadata } from "next";
import Link from "next/link";
import { AuthProvider } from "@/hooks/useAuth";
import { LoginForm } from "@/components/auth/LoginForm";
import { AuthHeader } from "@/components/layout/AuthHeader";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthProvider>
      <div className="flex min-h-screen flex-col bg-surface text-ink">
        <AuthHeader active="login" />

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-16 sm:px-6">
          <span className="clay-chip mb-4 inline-flex w-fit items-center px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] text-primary">
            School portal
          </span>
          <LoginForm />
          <p className="mt-8 text-center text-sm text-charcoal">
            Don&apos;t have a school account?{" "}
            <Link href="/register" className="font-bold text-primary hover:text-primary-dark">
              Register your school
            </Link>
          </p>
        </main>

        <footer className="px-4 pb-4 sm:px-6"><div className="mx-auto max-w-5xl rounded-[28px] bg-white/60 py-4 text-center text-xs font-medium text-muted shadow-clay-soft backdrop-blur-xl">
          <div className="mx-auto max-w-5xl px-4 py-6 text-center text-xs text-muted sm:px-6 lg:px-8">
            © 2026 Decimal · Kenyan data protection aligned
          </div>
        </div></footer>
      </div>
    </AuthProvider>
  );
}
