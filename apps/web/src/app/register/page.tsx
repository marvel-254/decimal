import type { Metadata } from "next";
import { AuthProvider } from "@/hooks/useAuth";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { AuthHeader } from "@/components/layout/AuthHeader";

export const metadata: Metadata = { title: "Register your school" };

export default function RegisterPage() {
  return (
    <AuthProvider>
      <div className="flex min-h-screen flex-col bg-surface text-ink">
        <AuthHeader active="register" />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <RegisterForm />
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
