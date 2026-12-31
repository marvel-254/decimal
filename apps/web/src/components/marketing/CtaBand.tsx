import { ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DOCS_URL } from "@/lib/site";

export function CtaBand({
  title = "Ready to run your school differently?",
  description = "Register your school in a few guided steps, or read the documentation to see how every module fits together.",
  primaryLabel = "Register your school",
  primaryHref = "/register",
  secondaryLabel = "Read the documentation",
  secondaryHref = DOCS_URL,
  secondaryExternal = true,
}: {
  title?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  secondaryExternal?: boolean;
}) {
  return (
    <section className="relative py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#DB2777] px-7 py-12 text-white shadow-clay-deep sm:rounded-[52px] sm:px-14 sm:py-16">
          <span className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/15 blur-3xl" aria-hidden />
          <span className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-[#38BDF8]/25 blur-3xl" aria-hidden />
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white">
              <BookOpen className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
              Decimal
            </span>
            <h2 className="mt-5 font-serif text-3xl font-black leading-tight text-white sm:text-4xl md:text-5xl">
              {title}
            </h2>
            <p className="mt-4 text-base font-medium leading-relaxed text-white/85 sm:text-lg">
              {description}
            </p>
          </div>
          <div className="relative mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Button href={primaryHref} variant="secondary" size="lg" className="w-full !text-primary sm:w-auto">
              {primaryLabel}
              <ArrowRight className="h-5 w-5" strokeWidth={2.5} aria-hidden />
            </Button>
            <Button
              href={secondaryHref}
              variant="ghost"
              size="lg"
              className="w-full !text-white hover:!bg-white/15 hover:!text-white sm:w-auto"
              {...(secondaryExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {secondaryLabel}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
