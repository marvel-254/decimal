import Link from "next/link";
import { ArrowLeft, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-16">
      <div className="w-full max-w-md text-center">
        <p className="text-sm font-bold uppercase tracking-[0.12em] text-primary">404</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">This page isn&apos;t on the timetable.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          The page you were looking for may have moved, or the link is no longer valid. Head back to
          your workspace or the home page.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <Button href="/dashboard" variant="primary">
            <LayoutDashboard className="h-4 w-4" aria-hidden />
            Open dashboard
          </Button>
          <Button href="/" variant="secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to home
          </Button>
        </div>
        <p className="mt-6 text-xs text-muted">
          Need help? <Link href="/login" className="font-semibold text-primary hover:text-primary-dark">Sign in to your portal</Link>
        </p>
      </div>
    </div>
  );
}
