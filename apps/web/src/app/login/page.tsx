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
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            School portal
          </p>
          <LoginForm />
          <p className="mt-8 text-center text-sm text-charcoal">
            Don&apos;t have a school account?{" "}
            <Link href="/register" className="font-semibold text-primary underline-offset-4 hover:underline">
              Register your school
            </Link>
          </p>
        </main>

        <footer className="border-t border-line bg-white">
          <div className="mx-auto max-w-5xl px-4 py-6 text-center text-xs text-muted sm:px-6 lg:px-8">
            © 2026 Decimal · Kenyan data protection aligned
          </div>
        </footer>
      </div>
    </AuthProvider>
  );
}
