import { cn, initials } from "@/lib/utils";

const palettes = [
  "bg-pastel-blue text-pastel-text-blue",
  "bg-pastel-green text-pastel-text-green",
  "bg-pastel-red text-pastel-text-red",
  "bg-pastel-yellow text-pastel-text-yellow",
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
    sm: "h-8 w-8 text-[10px]",
    md: "h-9 w-9 text-[11px]",
    lg: "h-10 w-10 text-xs",
  };
  const index =
    tone ??
    name
      .split("")
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % palettes.length;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-sm font-semibold border border-line",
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
