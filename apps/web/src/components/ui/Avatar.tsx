import { cn, initials } from "@/lib/utils";

const palettes = [
  "from-[#60A5FA] to-[#2563EB]",
  "from-[#6EE7B7] to-[#059669]",
  "from-[#F9A8D4] to-[#DB2777]",
  "from-[#FCD34D] to-[#D97706]",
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
    sm: "h-9 w-9 text-[11px]",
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
        "inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-serif font-extrabold text-white shadow-clay-button",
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
