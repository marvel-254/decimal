import type { Metadata } from "next";
import { AuthProvider } from "@/hooks/useAuth";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Register your school" };

export default function RegisterPage() {
  return (
    <AuthProvider>
      <RegisterPageContent />
    </AuthProvider>
  );
}

function RegisterPageContent() {
  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-muted">Decimal school registration</span>
          <a href="/login" className="text-sm font-semibold text-primary hover:text-primary-dark">
            Already registered? Sign in
          </a>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-10">
        <RegisterForm />
      </div>
    </div>
  );
}
