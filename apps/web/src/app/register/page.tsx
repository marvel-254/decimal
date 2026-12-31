import type { Metadata } from "next";
import { AuthProvider } from "@/hooks/useAuth";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { AuthHeader } from "@/components/layout/AuthHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Register your school",
  description:
    "Register your Kenyan CBE school on Decimal. Create your school workspace, principal account and start bringing admissions, academics, attendance, finance and timetabling together.",
  path: "/register",
  keywords: ["register school Kenya", "Decimal registration", "CBE school software onboarding"],
});

export default function RegisterPage() {
  return (
    <AuthProvider>
      <div className="flex min-h-screen flex-col bg-surface text-ink">
        <AuthHeader active="register" />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <RegisterForm />
        </main>
        <SiteFooter />
      </div>
    </AuthProvider>
  );
}
