import {
  AlertTriangle,
  CircleAlert,
  Clock,
  CalendarCheck,
  Wallet,
  UserPlus,
} from "lucide-react";

export function ProductPreview() {
  return (
    <div className="relative">
      {/* Drafting-sheet backdrop */}
      <div className="absolute -right-6 -top-6 hidden h-40 w-40 rounded-xl border border-primary/15 bg-primary-soft/60 sm:block" aria-hidden />
      <div className="absolute -bottom-8 -left-8 hidden h-48 w-48 rounded-xl border border-accent/20 bg-accent-soft/70 sm:block" aria-hidden />

      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
        {/* App chrome */}
        <div className="flex items-center justify-between border-b border-line bg-slate-50/80 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-ink text-[10px] font-bold text-white">
              GV
            </span>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-ink">Green Valley Academy</p>
              <p className="text-[11px] text-muted">Term 1, 2026 · Principal view</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
            Synced
          </span>
        </div>

        <div className="grid gap-4 p-4 sm:p-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Needs your attention
            </p>
            <div className="mt-2 divide-y divide-line rounded-lg border border-line">
              {[
                {
                  icon: CalendarCheck,
                  tone: "border-l-red-500",
                  title: "12 students need attendance follow-up",
                  meta: "4 without a recorded guardian reason",
                  action: "Review",
                },
                {
                  icon: Wallet,
                  tone: "border-l-orange-500",
                  title: "8 fee accounts are overdue",
                  meta: "KES 412,500 outstanding this term",
                  action: "Review",
                },
                {
                  icon: UserPlus,
                  tone: "border-l-amber-400",
                  title: "3 admissions await review",
                  meta: "Grade 7 and Grade 10 transfers",
                  action: "Open",
                },
              ].map((item) => (
                <div key={item.title} className={`flex items-center gap-3 border-l-4 px-3 py-2.5 ${item.tone}`}>
                  <item.icon className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-ink">{item.title}</p>
                    <p className="truncate text-[11px] text-muted">{item.meta}</p>
                  </div>
                  <span className="shrink-0 rounded-md border border-line bg-white px-2 py-1 text-[11px] font-semibold text-charcoal">
                    {item.action}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Attendance", value: "94.2%", delta: "+1.8%" },
              { label: "Fee collection", value: "82%", delta: "+6.4%" },
              { label: "Active learners", value: "1,176", delta: "+23" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg border border-line bg-slate-50/60 p-2.5">
                <p className="text-[11px] text-muted">{stat.label}</p>
                <p className="mt-0.5 text-lg font-bold leading-tight tracking-tight text-ink">{stat.value}</p>
                <p className="text-[11px] font-semibold text-emerald-700">{stat.delta}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50/60 px-3 py-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" aria-hidden />
            <p className="text-[12px] leading-snug text-charcoal">
              <span className="font-semibold text-ink">Timetable conflict resolved.</span> Grade 9B
              Mathematics moved to Tuesday 11:00 — teacher double-booking avoided.
            </p>
          </div>
        </div>
      </div>

      {/* Floating sync / offline chip */}
      <div className="absolute -bottom-5 right-4 hidden items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-md sm:flex">
        <Clock className="h-3.5 w-3.5 text-primary" aria-hidden />
        <span className="font-medium text-charcoal">Offline entry saved</span>
        <span className="text-muted">· syncing 4 changes</span>
      </div>

      <div className="absolute -left-5 top-16 hidden items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 shadow-md lg:flex">
        <CircleAlert className="h-3.5 w-3.5" aria-hidden />
        98% preference satisfaction
      </div>
    </div>
  );
}
