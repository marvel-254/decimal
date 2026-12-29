import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AuthProvider } from "@/hooks/useAuth";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-surface text-ink">
        <header className="border-b border-line bg-white">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md border border-line bg-white">
                  <Image src="/logo-mark.png" alt="" width={30} height={34} className="h-[30px] w-auto" />
                </span>
                <span className="text-[17px] font-bold tracking-tight text-ink">Decimal</span>
              </Link>
              <Link href="/" className="text-sm font-medium text-charcoal hover:text-primary">
                Home
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-sm px-4 py-12 sm:px-6 lg:py-16">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-1 text-xs font-semibold text-muted">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-primary text-white">
                <span className="h-2.5 w-2.5 text-[10px] font-bold">S</span>
              </span>
              Sign in
            </span>
          </div>
          <LoginForm />
          <p className="mt-8 text-center text-sm text-charcoal">
            Don&apos;t have a school account?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Register your school
            </Link>
          </p>
        </main>

        <footer className="border-t border-line bg-white mt-auto">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-muted">
            © 2026 Decimal · Kenyan data protection aligned
          </div>
        </footer>
      </div>
    </AuthProvider>
  );
}
