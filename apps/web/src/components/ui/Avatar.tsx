import { cn, initials } from "@/lib/utils";

const palettes = [
  "bg-blue-100 text-blue-800",
  "bg-emerald-100 text-emerald-800",
  "bg-orange-100 text-orange-800",
  "bg-violet-100 text-violet-800",
  "bg-amber-100 text-amber-900",
  "bg-sky-100 text-sky-800",
];

export function Avatar({
  name,
  size = "md",
  className,
  tone,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  tone?: number;
}) {
  const sizes = {
    sm: "h-8 w-8 text-[11px]",
    md: "h-10 w-10 text-xs",
    lg: "h-12 w-12 text-sm",
  };
  const index =
    tone ??
    name
      .split("")
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % palettes.length;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-white",
        sizes[size],
        palettes[index],
        className,
      )}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}
