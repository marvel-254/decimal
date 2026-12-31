import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative pb-10 pt-14 sm:pb-14 sm:pt-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="clay-chip inline-flex items-center px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] text-primary">
            {eyebrow}
          </span>
          <h1 className="clay-text-gradient mt-6 font-serif text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base font-medium leading-relaxed text-muted sm:text-lg">
            {description}
          </p>
          {children ? <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
