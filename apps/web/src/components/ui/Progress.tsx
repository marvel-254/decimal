import { cn } from "@/lib/utils";

export function Progress({
  value,
  tone = "primary",
  className,
  label,
}: {
  value: number;
  tone?: "primary" | "success" | "warning" | "danger";
  className?: string;
  label?: string;
}) {
  const tones = {
    primary: "bg-primary",
    success: "bg-pastel-text-green",
    warning: "bg-pastel-text-yellow",
    danger: "bg-pastel-text-red",
  };
  return (
    <div
      className={cn("h-1.5 w-full overflow-hidden rounded-sm bg-surface", className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-label={label}
    >
      <div
        className={cn("h-full rounded-sm transition-all duration-500", tones[tone])}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
