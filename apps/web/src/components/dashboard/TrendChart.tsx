import { cn } from "@/lib/utils";

export function TrendChart({
  data,
  tone = "primary",
  suffix = "%",
  className,
}: {
  data: Array<{ label: string; value: number }>;
  tone?: "primary" | "success" | "accent";
  suffix?: string;
  className?: string;
}) {
  const tones = {
    primary: "bg-gradient-to-t from-[#7C3AED] to-[#C4B5FD]",
    success: "bg-gradient-to-t from-[#059669] to-[#6EE7B7]",
    accent: "bg-gradient-to-t from-[#DB2777] to-[#F9A8D4]",
  };
  return (
    <div className={cn("w-full", className)}>
      <div className="flex h-36 items-end gap-2" role="img" aria-label={`Trend: ${data.map((d) => `${d.label} ${d.value}${suffix}`).join(", ")}`}>
        {data.map((item, index) => (
          <div key={item.label} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-[10px] font-bold tabular-nums text-muted opacity-0 transition-opacity group-hover:opacity-100">
              {item.value}{suffix}
            </span>
            <div
              className={cn(
                "w-full max-w-[34px] rounded-t-[20px] transition-opacity",
                tones[tone],
                index === data.length - 1 ? "opacity-100" : "opacity-35 group-hover:opacity-70",
              )}
              style={{ height: `${Math.max(8, item.value - 35)}%` }}
              title={`${item.label}: ${item.value}${suffix}`}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 border-t border-line pt-2">
        {data.map((item) => (
          <span key={item.label} className="flex-1 text-center text-[10px] font-medium text-muted">
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
