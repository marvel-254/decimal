import type { Metadata } from "next";
import Link from "next/link";
import { AuthProvider } from "@/hooks/useAuth";
import { LoginForm } from "@/components/auth/LoginForm";
import { AuthHeader } from "@/components/layout/AuthHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Sign in",
  description:
    "Sign in to your Decimal school portal for principals, teachers, finance teams, admissions officers, parents and administrators.",
  path: "/login",
  keywords: ["Decimal sign in", "school portal login Kenya", "Decimal login"],
});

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

        <SiteFooter />
      </div>
    </AuthProvider>
  );
}
