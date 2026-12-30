import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "neutral" | "info" | "success" | "warning" | "danger" | "accent" | "dark" | "violet";

const variants: Record<Variant, string> = {
  neutral: "bg-white/80 text-muted",
  info: "bg-pastel-blue text-pastel-text-blue",
  success: "bg-pastel-green text-pastel-text-green",
  warning: "bg-pastel-yellow text-pastel-text-yellow",
  danger: "bg-pastel-red text-pastel-text-red",
  accent: "bg-[#FCE7F3] text-[#BE185D]",
  dark: "bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-white",
  violet: "bg-primary-soft text-primary",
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
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-serif text-[10px] font-extrabold uppercase leading-4 tracking-[0.08em] shadow-clay-soft",
        variants[variant],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden />}
      {children}
    </span>
  );
}
