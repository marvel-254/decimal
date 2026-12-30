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
    primary: "bg-gradient-to-r from-[#A78BFA] to-[#7C3AED]",
    success: "bg-gradient-to-r from-[#6EE7B7] to-[#059669]",
    warning: "bg-gradient-to-r from-[#FCD34D] to-[#F59E0B]",
    danger: "bg-gradient-to-r from-[#FDA4AF] to-[#E11D48]",
  };
  return (
    <div
      className={cn("h-3 w-full overflow-hidden rounded-full bg-[#EFEBF5] p-0.5 shadow-clay-pressed-sm", className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-label={label}
    >
      <div
        className={cn("h-full rounded-full shadow-[inset_1px_1px_2px_rgba(255,255,255,0.5)] transition-all duration-500", tones[tone])}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
