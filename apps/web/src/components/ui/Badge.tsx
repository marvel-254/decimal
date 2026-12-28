import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "neutral" | "info" | "success" | "warning" | "danger" | "accent" | "violet";

const variants: Record<Variant, string> = {
  neutral: "border-slate-200 bg-slate-50 text-slate-700",
  info: "border-blue-200 bg-blue-50 text-blue-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  danger: "border-red-200 bg-red-50 text-red-800",
  accent: "border-orange-200 bg-orange-50 text-orange-900",
  violet: "border-violet-200 bg-violet-50 text-violet-800",
};

const dots: Record<Variant, string> = {
  neutral: "bg-slate-400",
  info: "bg-blue-600",
  success: "bg-emerald-600",
  warning: "bg-amber-500",
  danger: "bg-red-600",
  accent: "bg-orange-500",
  violet: "bg-violet-600",
};

export function Badge({
  children,
  variant = "neutral",
  dot = false,
  className,
}: {
  children: ReactNode;
  variant?: Variant;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5",
        variants[variant],
        className,
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dots[variant])} aria-hidden />}
      {children}
    </span>
  );
}
