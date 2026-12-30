import Link from "next/link";
import { ArrowLeft, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="card w-full max-w-lg p-8 text-center sm:p-10">
        <span className="mx-auto flex h-20 w-20 animate-clay-breathe items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] font-serif text-2xl font-black text-white shadow-clay-button">
          404
        </span>
        <h1 className="mt-6 font-serif text-3xl font-black tracking-tight text-ink">This page isn&apos;t on the timetable.</h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          The page you were looking for may have moved, or the link is no longer valid. Head back to
          your workspace or the home page.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href="/dashboard" variant="primary">
            <LayoutDashboard className="h-4 w-4" aria-hidden />
            Open dashboard
          </Button>
          <Button href="/" variant="secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to home
          </Button>
        </div>
        <p className="mt-6 text-sm text-muted">
          Need help? <Link href="/login" className="font-bold text-primary hover:text-primary-dark">Sign in to your portal</Link>
        </p>
      </div>
    </div>
  );
}
