import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "neutral" | "info" | "success" | "warning" | "danger" | "accent" | "dark" | "violet";

const variants: Record<Variant, string> = {
  neutral: "border-line bg-surface text-muted",
  info: "border-line bg-pastel-blue text-pastel-text-blue",
  success: "border-line bg-pastel-green text-pastel-text-green",
  warning: "border-line bg-pastel-yellow text-pastel-text-yellow",
  danger: "border-line bg-pastel-red text-pastel-text-red",
  accent: "border-line bg-pastel-blue text-pastel-text-blue",
  dark: "border-line bg-primary text-white",
  violet: "border-line bg-pastel-blue text-pastel-text-blue",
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
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold leading-5 uppercase tracking-[0.05em]",
        variants[variant],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" aria-hidden />}
      {children}
    </span>
  );
}
