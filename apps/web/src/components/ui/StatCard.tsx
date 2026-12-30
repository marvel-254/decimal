import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const orbTones = [
  "from-[#60A5FA] to-[#2563EB]",
  "from-[#C4B5FD] to-[#7C3AED]",
  "from-[#F9A8D4] to-[#DB2777]",
  "from-[#6EE7B7] to-[#059669]",
  "from-[#7DD3FC] to-[#0284C7]",
  "from-[#FCD34D] to-[#D97706]",
];

export function StatCard({
  label,
  value,
  delta,
  trend = "up",
  hint,
  icon,
  href,
  className,
}: {
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down";
  hint?: string;
  icon?: ReactNode;
  href?: string;
  className?: string;
}) {
  const tone = orbTones[label.length % orbTones.length];
  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="font-serif text-sm font-extrabold uppercase tracking-[0.08em] text-muted">{label}</p>
        {icon && (
          <span
            className={cn(
              "flex h-12 w-12 shrink-0 animate-clay-breathe items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-clay-button",
              tone,
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <p className="font-serif text-3xl font-black leading-none tracking-tight text-ink">{value}</p>
        {delta && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold",
              trend === "down" ? "bg-pastel-red text-pastel-text-red" : "bg-pastel-green text-pastel-text-green",
            )}
          >
            {delta}
          </span>
        )}
      </div>
      {hint && <p className="mt-2 text-xs text-muted">{hint}</p>}
    </>
  );

  const classes = cn("card p-5 sm:p-6", href && "card-hover block", className);

  if (href) {
    return (
      <Link href={href} className={classes}>
        {inner}
      </Link>
    );
  }
  return <div className={classes}>{inner}</div>;
}
