"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Sparkles,
  Clock,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  History,
  Loader2,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Select } from "@/components/ui/Input";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/lib/utils";

type Pathway = "STEM" | "Arts & Sports" | "Social Sciences";
type Tab = "workspace" | "constraints" | "history";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const scheduleRows = [
  { type: "period" as const, start: "08:00", end: "08:40" },
  { type: "period" as const, start: "08:40", end: "09:20" },
  { type: "period" as const, start: "09:20", end: "10:00" },
  { type: "break" as const, start: "10:00", title: "Break · 20 minutes" },
  { type: "period" as const, start: "10:20", end: "11:00" },
  { type: "period" as const, start: "11:00", end: "11:40" },
  { type: "period" as const, start: "11:40", end: "12:20" },
  { type: "break" as const, start: "12:20", title: "Lunch & co-curricular · 1 hour 40 minutes" },
  { type: "period" as const, start: "14:00", end: "14:40" },
  { type: "period" as const, start: "14:40", end: "15:20" },
];

type Lesson = { subject: string; teacher: string; room: string; tone: "blue" | "green" | "orange" | "violet" | "slate" };

const lessonPools: Record<string, Lesson[]> = {
  "Grade 8A": [
    { subject: "Mathematics", teacher: "J. Kamau", room: "Room 12", tone: "blue" },
    { subject: "English", teacher: "F. Njeri", room: "Room 12", tone: "green" },
    { subject: "Integrated Science", teacher: "M. Wanjiru", room: "Lab 2", tone: "orange" },
    { subject: "Kiswahili", teacher: "S. Achieng", room: "Room 12", tone: "violet" },
    { subject: "Social Studies", teacher: "D. Mutua", room: "Room 12", tone: "slate" },
    { subject: "Pre-Technical", teacher: "P. Ochieng", room: "Workshop", tone: "orange" },
    { subject: "Creative Arts", teacher: "R. Atieno", room: "Art Room", tone: "green" },
    { subject: "Physical Education", teacher: "D. Kiprotich", room: "Field", tone: "blue" },
  ],
  "Grade 10 STEM": [
    { subject: "Mathematics", teacher: "J. Kamau", room: "Room 12", tone: "blue" },
    { subject: "Physics", teacher: "P. Ochieng", room: "Lab 2", tone: "orange" },
    { subject: "Chemistry", teacher: "M. Wanjiru", room: "Lab 1", tone: "orange" },
    { subject: "Biology", teacher: "M. Wanjiru", room: "Lab 3", tone: "green" },
    { subject: "English", teacher: "F. Njeri", room: "Room 14", tone: "green" },
    { subject: "Kiswahili", teacher: "S. Achieng", room: "Room 14", tone: "violet" },
    { subject: "Computer Studies", teacher: "D. Kiprotich", room: "ICT Lab", tone: "blue" },
    { subject: "Physical Education", teacher: "D. Kiprotich", room: "Field", tone: "slate" },
  ],
  "Grade 11 Arts": [
    { subject: "English", teacher: "F. Njeri", room: "Room 15", tone: "green" },
    { subject: "Kiswahili", teacher: "S. Achieng", room: "Room 15", tone: "violet" },
    { subject: "History", teacher: "D. Mutua", room: "Room 15", tone: "slate" },
    { subject: "Geography", teacher: "A. Kilonzo", room: "Room 16", tone: "green" },
    { subject: "Fine Art", teacher: "R. Atieno", room: "Art Studio", tone: "orange" },
    { subject: "Music & Dance", teacher: "B. Wekesa", room: "Music Room", tone: "violet" },
    { subject: "CRE", teacher: "S. Achieng", room: "Room 15", tone: "slate" },
    { subject: "Physical Education", teacher: "D. Kiprotich", room: "Field", tone: "blue" },
  ],
  "Grade 11 Social": [
    { subject: "History", teacher: "D. Mutua", room: "Room 16", tone: "slate" },
    { subject: "Geography", teacher: "A. Kilonzo", room: "Room 16", tone: "green" },
    { subject: "CRE", teacher: "S. Achieng", room: "Room 16", tone: "slate" },
    { subject: "English", teacher: "F. Njeri", room: "Room 16", tone: "green" },
    { subject: "Kiswahili", teacher: "S. Achieng", room: "Room 16", tone: "violet" },
    { subject: "Mathematics", teacher: "J. Kamau", room: "Room 16", tone: "blue" },
    { subject: "Business Studies", teacher: "E. Njoroge", room: "Room 18", tone: "orange" },
    { subject: "Physical Education", teacher: "D. Kiprotich", room: "Field", tone: "blue" },
  ],
};

const classOptions = [
  { label: "Grade 8A · CBE Core", value: "Grade 8A" },
  { label: "Grade 10 STEM", value: "Grade 10 STEM" },
  { label: "Grade 11 Arts & Sports", value: "Grade 11 Arts" },
  { label: "Grade 11 Social Sciences", value: "Grade 11 Social" },
];

const pathwayToClass: Record<Pathway, string> = {
  STEM: "Grade 10 STEM",
  "Arts & Sports": "Grade 11 Arts",
  "Social Sciences": "Grade 11 Social",
};

const pathwayMultiplier: Record<Pathway, string> = {
  STEM: "×1.15 lab & equipment priorities",
  "Arts & Sports": "×1.12 studio & space priorities",
  "Social Sciences": "×1.10 cohort continuity priorities",
};

// Pastel lesson card tones mapped to the minimalist pastel palette.
const toneClasses: Record<Lesson["tone"], string> = {
  blue: "border-white/80 bg-pastel-blue text-pastel-text-blue",
  green: "border-white/80 bg-pastel-green text-pastel-text-green",
  orange: "border-white/80 bg-pastel-yellow text-pastel-text-yellow",
  violet: "border-white/80 bg-pastel-red text-pastel-text-red",
  slate: "border-white/80 bg-white text-charcoal",
};

function buildGrid(className: string): Lesson[][] {
  const pool = lessonPools[className] ?? lessonPools["Grade 10 STEM"];
  return days.map((_, dayIndex) =>
    Array.from({ length: 8 }, (_, periodIndex) => pool[(dayIndex * 5 + periodIndex * 3 + 1) % pool.length]),
  );
}

type ConstraintDef = {
  key: string;
  label: string;
  description: string;
  defaultValue: number;
  hard?: boolean;
};

const constraintGroups: Array<{ title: string; caption: string; items: ConstraintDef[] }> = [
  {
    title: "Core safeguards",
    caption: "Hard constraints are always enforced by the engine.",
    items: [
      { key: "BasicCompulsoryTime", label: "Basic compulsory time", description: "Keep activities within configured school hours.", defaultValue: 100, hard: true },
      { key: "BasicCompulsorySpace", label: "Basic compulsory space", description: "Respect room capacity and availability.", defaultValue: 100, hard: true },
      { key: "ActivitiesNotOverlapping", label: "No overlapping activities", description: "Teachers, classes and rooms cannot be double-booked.", defaultValue: 95, hard: true },
      { key: "ActivityPreferredTimeSlots", label: "Preferred time slots", description: "Place lessons in the slots preferred by departments.", defaultValue: 70 },
    ],
  },
  {
    title: "Teachers",
    caption: "Tune how strongly teacher workload preferences are protected.",
    items: [
      { key: "TeacherNotAvailableTimes", label: "Teacher unavailable times", description: "Never schedule a teacher when they are unavailable.", defaultValue: 85 },
      { key: "TeacherMaxHoursDaily", label: "Max hours per day", description: "Cap daily teaching load for each teacher.", defaultValue: 75 },
      { key: "TeacherMaxGapsPerDay", label: "Max daily gaps", description: "Avoid idle free periods between lessons.", defaultValue: 65 },
      { key: "TeacherMaxDaysPerWeek", label: "Max days per week", description: "Limit the number of days a teacher attends school.", defaultValue: 70 },
    ],
  },
  {
    title: "Students & classes",
    caption: "Protect learning time, breaks and balanced daily loads.",
    items: [
      { key: "StudentsSetNotAvailableTimes", label: "Class unavailable times", description: "Respect unavailable slots for classes and streams.", defaultValue: 85 },
      { key: "StudentsMaxHoursDaily", label: "Max learning hours daily", description: "Avoid overloading learners with too many lessons.", defaultValue: 80 },
      { key: "StudentsMinHoursDaily", label: "Min learning hours daily", description: "Prevent days that are mostly free periods.", defaultValue: 60 },
      { key: "BreakTimes", label: "Break and lunch protection", description: "Keep scheduled breaks clear of lessons.", defaultValue: 90 },
    ],
  },
  {
    title: "Rooms & pathways",
    caption: "CBE senior pathway priorities and specialist spaces.",
    items: [
      { key: "RoomNotAvailableTimes", label: "Room unavailable times", description: "Respect lab, studio and hall bookings.", defaultValue: 85 },
      { key: "ActivityPreferredRoom", label: "Preferred rooms", description: "Schedule specialist lessons in suitable rooms.", defaultValue: 75 },
      { key: "TwoActivitiesGrouped", label: "Grouped pathway lessons", description: "Keep double lessons and pathway sessions together.", defaultValue: 65 },
      { key: "ThreeActivitiesGrouped", label: "Triple practical blocks", description: "Group labs and practicals into extended blocks.", defaultValue: 60 },
    ],
  },
];

const defaultWeights: Record<string, number> = Object.fromEntries(
  constraintGroups.flatMap((group) => group.items.map((item) => [item.key, item.defaultValue])),
);

const hardKeys = new Set(
  constraintGroups.flatMap((group) => group.items.filter((item) => item.hard).map((item) => item.key)),
);

type HistoryEntry = {
  id: string;
  label: string;
  date: string;
  status: "SOLVED" | "TIMEOUT" | "UNSOLVABLE";
  satisfaction: number;
  activities: number;
  duration: string;
  pathway: string;
};

const initialHistory: HistoryEntry[] = [
  { id: "h1", label: "Term 1 · STEM master draft", date: "27 Dec 2026, 09:12", status: "SOLVED", satisfaction: 98, activities: 42, duration: "1m 48s", pathway: "STEM" },
  { id: "h2", label: "Term 1 · Junior school (Grade 7–9)", date: "26 Dec 2026, 16:40", status: "SOLVED", satisfaction: 96, activities: 58, duration: "2m 12s", pathway: "CBE core" },
  { id: "h3", label: "Term 1 · Arts & Sports", date: "24 Dec 2026, 11:05", status: "TIMEOUT", satisfaction: 91, activities: 31, duration: "5m 00s", pathway: "Arts & Sports" },
];

function computeSatisfaction(weights: Record<string, number>) {
  const soft = Object.entries(weights).filter(([key]) => !hardKeys.has(key));
  const avg = soft.reduce((sum, [, value]) => sum + value, 0) / soft.length;
  return Math.min(100, Math.max(72, Math.round(88 + avg * 0.13)));
}

export function TimetableWorkspace() {
  const [tab, setTab] = useState<Tab>("workspace");
  const [pathway, setPathway] = useState<Pathway>("STEM");
  const [className, setClassName] = useState("Grade 10 STEM");
  const [cbeMode, setCbeMode] = useState(true);
  const [weights, setWeights] = useState<Record<string, number>>(defaultWeights);
  const [activePreset, setActivePreset] = useState<"cbe" | "strict" | "lenient" | "custom">("cbe");
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedAt, setGeneratedAt] = useState<string>("09:12");
  const [history, setHistory] = useState<HistoryEntry[]>(initialHistory);
  const [toast, setToast] = useState<string | null>(null);

  const [showExport, setShowExport] = useState(false);
  const timerRef = useRef<number | null>(null);
  const toastRef = useRef<number | null>(null);

  const grid = useMemo(() => buildGrid(className), [className]);
  const satisfaction = useMemo(() => computeSatisfaction(weights), [weights]);
  const softPreferencesMet = satisfaction >= 97 ? 1 : satisfaction >= 94 ? 2 : 4;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (toastRef.current) window.clearTimeout(toastRef.current);
    };
  }, []);

  function notify(message: string) {
    setToast(message);
    if (toastRef.current) window.clearTimeout(toastRef.current);
    toastRef.current = window.setTimeout(() => setToast(null), 4200);
  }

  function runGeneration() {
    if (generating) return;
    setTab("workspace");
    setGenerating(true);
    setProgress(0);
    let current = 0;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      current += 14;
      if (current >= 100) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setProgress(100);
        window.setTimeout(() => {
          setGenerating(false);
          const now = new Date();
          const stamp = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
          setGeneratedAt(stamp);
          const sat = computeSatisfaction(weights);
          setHistory((prev) => [
            {
              id: `h-${Date.now()}`,
              label: `${className} · regenerated draft`,
              date: `27 Dec 2026, ${stamp}`,
              status: "SOLVED",
              satisfaction: sat,
              activities: 42,
              duration: "1m 36s",
              pathway,
            },
            ...prev,
          ]);
          notify(`Timetable generated for ${className} — ${sat}% preference satisfaction, 0 hard conflicts.`);
        }, 260);
      } else {
        setProgress(current);
      }
    }, 130);
  }

  function applyPreset(preset: "cbe" | "strict" | "lenient") {
    const next: Record<string, number> = {};
    for (const [key, value] of Object.entries(defaultWeights)) {
      if (hardKeys.has(key)) {
        next[key] = 100;
      } else if (preset === "cbe") {
        next[key] = value;
      } else if (preset === "strict") {
        next[key] = Math.min(100, value + 15);
      } else {
        next[key] = Math.max(20, value - 20);
      }
    }
    setWeights(next);
    setActivePreset(preset);
  }

  function updateWeight(key: string, value: number) {
    if (hardKeys.has(key)) return;
    setWeights((prev) => ({ ...prev, [key]: value }));
    setActivePreset("custom");
  }

  function exportFile(format: "fet" | "csv" | "html") {
    setShowExport(false);
    const safeClass = className.replace(/\s+/g, "-").toLowerCase();
    if (format === "csv") {
      const header = ["Period", ...days].join(",");
      const rows = scheduleRows.flatMap((row, rowIndex) => {
        if (row.type === "break") {
          return [`${row.start} ${row.title}`, ...days.map(() => "Break")].join(",");
        }
        const periodIndex = scheduleRows.slice(0, rowIndex).filter((r) => r.type === "period").length;
        return [
          `${row.start}-${row.end}`,
          ...days.map((_, dayIndex) => {
            const lesson = grid[dayIndex][periodIndex];
            return `"${lesson.subject} (${lesson.teacher}, ${lesson.room})"`;
          }),
        ].join(",");
      });
      download(`${safeClass}-timetable.csv`, [header, ...rows].join("\n"), "text/csv");
      notify("Timetable exported as CSV.");
      return;
    }
    if (format === "html") {
      const rowsHtml = scheduleRows
        .map((row, rowIndex) => {
          if (row.type === "break") {
            return `<tr><td>${row.start}</td><td colspan="5">${row.title}</td></tr>`;
          }
          const periodIndex = scheduleRows.slice(0, rowIndex).filter((r) => r.type === "period").length;
          return `<tr><td>${row.start}–${row.end}</td>${days
            .map((_, dayIndex) => {
              const lesson = grid[dayIndex][periodIndex];
              return `<td><strong>${lesson.subject}</strong><br><small>${lesson.teacher} · ${lesson.room}</small></td>`;
            })
            .join("")}</tr>`;
        })
        .join("");
      const html = `<!doctype html><html><head><meta charset="utf-8"><title>${className} timetable</title><style>body{font-family:"DM Sans",system-ui,sans-serif;padding:32px;color:#332F3A;background:#F4F1FA}table{border-collapse:collapse;width:100%}td,th{border:1px solid #E7E1F1;border-radius:12px;padding:10px;font-size:12px;vertical-align:top}th{background:#EDE9FE;text-align:left;border-radius:12px}</style></head><body><h1>${className} · Term 1, 2026</h1><p>Green Valley Academy · Generated by Decimal</p><table><thead><tr><th>Time</th>${days.map((d) => `<th>${d}</th>`).join("")}</tr></thead><tbody>${rowsHtml}</tbody></table></body></html>`;
      download(`${safeClass}-timetable.html`, html, "text/html");
      notify("Printable timetable exported as HTML.");
      return;
    }
    const activities = scheduleRows.flatMap((row, rowIndex) => {
      if (row.type === "break") return "";
      const periodIndex = scheduleRows.slice(0, rowIndex).filter((r) => r.type === "period").length;
      return days
        .map((_, dayIndex) => {
          const lesson = grid[dayIndex][periodIndex];
          return `    <Activity>\n      <Subject>${lesson.subject}</Subject>\n      <Teacher>${lesson.teacher}</Teacher>\n      <Room>${lesson.room}</Room>\n      <Day>${dayIndex}</Day>\n      <Hour>${periodIndex + 1}</Hour>\n    </Activity>`;
        })
        .join("\n");
    });
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<fet version="7.14.1">\n  <Institution_Name>Green Valley Academy</Institution_Name>\n  <Comments>Generated by Decimal · ${className} · ${pathway}</Comments>\n  <Activities>\n${activities}\n  </Activities>\n</fet>`;
    download(`${safeClass}-timetable.fet`, xml, "application/xml");
    notify("Timetable exported as .fet XML.");
  }

  function download(filename: string, content: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: "workspace", label: "Workspace" },
    { id: "constraints", label: "Constraint weights" },
    { id: "history", label: "History" },
  ];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span>Office</span>
            <span className="text-muted">/</span>
            <span className="font-medium text-charcoal">Timetable workspace</span>
            <Badge variant="neutral">FET engine · 37+ constraints</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">Timetable workspace</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Generate class, teacher and room timetables with constraint weights that reflect your
            school — then review conflicts before publishing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[18px] bg-white px-3.5 text-[13px] font-bold text-ink shadow-clay-soft transition-all hover:-translate-y-0.5 hover:text-primary">
            <Upload className="h-3.5 w-3.5" aria-hidden />
            Import .fet
            <input
              type="file"
              accept=".fet,.xml"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) notify(`Received ${file.name} — parsing is wired to the shared Postgres import service.`);
                e.target.value = "";
              }}
            />
          </label>
          <div className="relative">
            <Button variant="secondary" size="sm" onClick={() => setShowExport((v) => !v)} aria-expanded={showExport}>
              <Download className="h-3.5 w-3.5" aria-hidden />
              Export
              <ChevronDown className="h-3.5 w-3.5" aria-hidden />
            </Button>
            {showExport && (
              <div className="absolute right-0 z-20 mt-1.5 w-52 overflow-hidden rounded-[16px] border border-line bg-white p-1 border">
                {[
                  { id: "fet" as const, label: "Export .fet XML", icon: FileCode2 },
                  { id: "csv" as const, label: "Export CSV", icon: FileSpreadsheet },
                  { id: "html" as const, label: "Export printable HTML", icon: FileText },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => exportFile(item.id)}
                    className="flex w-full items-center gap-2 rounded-[16px] px-2.5 py-2 text-[13px] font-medium text-charcoal hover:bg-surface"
                  >
                    <item.icon className="h-3.5 w-3.5 text-muted" aria-hidden />
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button variant="primary" size="sm" onClick={runGeneration} disabled={generating}>
            {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Wand2 className="h-3.5 w-3.5" aria-hidden />}
            {generating ? "Generating…" : "Generate timetable"}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex gap-1" role="tablist" aria-label="Timetable sections">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "-mb-px inline-flex min-h-10 items-center gap-2 border-b-2 px-3 text-sm font-bold transition-colors",
                tab === item.id
                  ? "border-ink text-ink"
                  : "border-transparent text-muted hover:border-line hover:text-charcoal",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="hidden items-center gap-1.5 pb-2 text-xs text-muted sm:inline-flex">
          <Clock className="h-3.5 w-3.5" aria-hidden />
          Last generated today at {generatedAt} · 1m 48s solve time
        </p>
      </div>

      {tab === "workspace" && (
        <div className="grid gap-6 xl:grid-cols-[310px_minmax(0,1fr)]">
          {/* Config panel */}
          <div className="space-y-4">
            <Card>
              <CardHeader title="Generation setup" icon={<Settings2 className="h-4 w-4" aria-hidden />} />
              <CardContent className="space-y-5">
                <div>
                  <p className="text-sm font-medium text-charcoal">Senior School pathway</p>
                  <div className="mt-2 space-y-2" role="radiogroup" aria-label="Senior School pathway">
                    {(["STEM", "Arts & Sports", "Social Sciences"] as Pathway[]).map((option) => (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={pathway === option}
                        onClick={() => {
                          setPathway(option);
                          setClassName(pathwayToClass[option]);
                        }}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-[16px] border border-line px-3 py-2.5 text-left transition-colors",
                          pathway === option
                            ? "border-ink bg-white ring-1 ring-ink/20"
                            : "border-white/80 bg-white hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary-soft",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-4 w-4 shrink-0 items-center justify-center rounded-[16px] border",
                            pathway === option ? "border-ink" : "border-line",
                          )}
                        >
                          {pathway === option && <span className="h-2 w-2 rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED]" aria-hidden />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-bold text-ink">{option}</span>
                          <span className="block text-[11px] text-muted">
                            {option === "STEM"
                              ? "Lab space, practicals & double sciences"
                              : option === "Arts & Sports"
                                ? "Studios, performance & PE facilities"
                                : "Cohort continuity & humanities"}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <Select
                  label="Class / stream"
                  name="classStream"
                  options={classOptions}
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                />

                <div className="rounded-[16px] border border-line bg-surface p-3">
                  <Toggle
                    checked={cbeMode}
                    onChange={setCbeMode}
                    label="CBE mode"
                    description="Tune weights for mastery demonstration, conferencing and portfolio evidence."
                  />
                </div>

                <div className="rounded-[16px] border border-line p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-[0.06em] text-muted">Active weights</p>
                    <button
                      type="button"
                      onClick={() => setTab("constraints")}
                      className="text-xs font-bold text-charcoal hover:text-ink"
                    >
                      Edit weights
                    </button>
                  </div>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-ink">{satisfaction}%</p>
                  <p className="text-xs text-muted">Estimated preference satisfaction</p>
                  <div className="mt-3 flex items-center justify-between rounded-[16px] bg-surface px-2.5 py-2 text-xs">
                    <span className="text-muted">Pathway priority</span>
                    <span className="font-bold text-charcoal">{pathwayMultiplier[pathway]}</span>
                  </div>
                </div>

                {generating && (
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-charcoal">
                      <span>Solving constraints…</span>
                      <span className="tabular-nums">{progress}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-[16px] bg-surface">
                      <div className="h-full rounded-[16px] bg-gradient-to-r from-[#A78BFA] to-[#7C3AED] transition-all duration-150" style={{ width: `${progress}%` }} />
                    </div>
                    <p className="mt-1.5 text-[11px] text-muted">
                      Placement · teacher availability · room fit · pathway rules
                    </p>
                  </div>
                )}

                <Button variant="primary" size="md" className="w-full" onClick={runGeneration} disabled={generating}>
                  {generating ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Wand2 className="h-4 w-4" aria-hidden />}
                  {generating ? "Generating timetable…" : "Generate timetable"}
                </Button>
                <p className="text-center text-[11px] text-muted">
                  Deterministic engine · nothing is published until you approve it.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader title="Engine summary" />
              <CardContent className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-muted">Activities</p>
                  <p className="mt-0.5 text-lg font-bold text-ink">40 / 40</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Hard conflicts</p>
                  <p className="mt-0.5 text-lg font-bold text-ink">0</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Soft preferences met</p>
                  <p className="mt-0.5 text-lg font-bold text-ink">{softPreferencesMet}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Solve time</p>
                  <p className="mt-0.5 text-lg font-bold text-ink">1m 48s</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Timetable display */}
          <div className="space-y-4">
            <Card>
              <CardHeader
                title={`${className} · Term 1 master timetable`}
                description={`${pathway} pathway · 5 days · 8 teaching periods · Generated ${generatedAt}`}
                icon={<Clock className="h-4 w-4" aria-hidden />}
                action={
                  <div className="flex items-center gap-2">
                    <Badge variant="neutral" dot>SOLVED</Badge>
                    <Badge variant="neutral">Draft</Badge>
                  </div>
                }
              />

              <div className="flex flex-col gap-4 border-b border-line bg-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-[16px]"
                    style={{ background: `conic-gradient(#7C3AED ${satisfaction * 3.6}deg, #E9E3F5 0deg)` }}
                    role="img"
                    aria-label={`${satisfaction}% preference satisfaction`}
                  >
                    <span className="flex h-[52px] w-[52px] flex-col items-center justify-center rounded-[16px] bg-white">
                      <span className="text-base font-bold leading-none text-ink">{satisfaction}%</span>
                      <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wide text-muted">met</span>
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-ink">Preference satisfaction</p>
                    <p className="mt-0.5 text-xs leading-5 text-muted">
                      {satisfaction >= 97
                        ? "1 soft preference could not be satisfied."
                        : `${softPreferencesMet} soft preferences need review before publishing.`}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <Badge variant="neutral">0 critical</Badge>
                      <Badge variant="neutral">0 hard conflicts</Badge>
                      {satisfaction < 97 && <Badge variant="neutral">{softPreferencesMet} soft</Badge>}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={() => notify("Timetable published to class and teacher views.")}>
                    Publish draft
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto p-4 sm:p-5">
                <div className="min-w-[820px]">
                  <div className="grid grid-cols-[74px_repeat(5,1fr)] gap-1.5">
                    <div />
                    {days.map((day) => (
                      <div key={day} className="rounded-[16px] bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] px-2 py-2.5 text-center text-xs font-bold text-white shadow-clay-button">
                        {day}
                      </div>
                    ))}
                  </div>

                  {scheduleRows.map((row, rowIndex) => {
                    if (row.type === "break") {
                      return (
                        <div key={`break-${rowIndex}`} className="mt-1.5 grid grid-cols-[74px_repeat(5,1fr)] gap-1.5">
                          <div className="flex items-center justify-end pr-1.5 text-[11px] font-medium tabular-nums text-muted">
                            {row.start}
                          </div>
                          <div className="col-span-5 flex min-h-[34px] items-center justify-center rounded-[16px] border border-dashed border-line bg-surface text-[11px] font-medium text-muted">
                            {row.title}
                          </div>
                        </div>
                      );
                    }
                    const periodIndex = scheduleRows.slice(0, rowIndex).filter((r) => r.type === "period").length;
                    return (
                      <div key={row.start} className="mt-1.5 grid grid-cols-[74px_repeat(5,1fr)] gap-1.5">
                        <div className="flex flex-col items-end justify-center pr-1.5 text-right">
                          <span className="text-[11px] font-bold tabular-nums text-charcoal">{row.start}</span>
                          <span className="text-[10px] tabular-nums text-muted">{row.end}</span>
                        </div>
                        {days.map((day, dayIndex) => {
                          const lesson = grid[dayIndex][periodIndex];
                          const isWarning =
                            softPreferencesMet > 1 &&
                            day === "Thursday" &&
                            periodIndex === 2 &&
                            className === "Grade 10 STEM";
                          return (
                            <div
                              key={`${day}-${row.start}`}
                              className={cn(
                                "min-h-[58px] rounded-[20px] border px-2.5 py-2 shadow-clay-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-clay-card",
                                toneClasses[lesson.tone],
                                isWarning && "ring-2 ring-[#F59E0B]/50 ring-offset-2",
                              )}
                            >
                              <p className="truncate text-[12px] font-bold leading-4 text-ink">{lesson.subject}</p>
                              <p className="mt-1 truncate text-[10px] leading-3.5 text-muted">{lesson.teacher}</p>
                              <p className="truncate text-[10px] leading-3.5 text-muted">{lesson.room}</p>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>

              <CardFooter className="flex-wrap">
                <div className="flex items-center gap-3 text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED]" aria-hidden /> Core
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#F9A8D4] to-[#DB2777]" aria-hidden /> Languages / Arts
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-[#7DD3FC] to-[#0284C7]" aria-hidden /> Sciences / Technical
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => exportFile("fet")}>
                    .fet
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => exportFile("csv")}>
                    CSV
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => exportFile("html")}>
                    HTML
                  </Button>
                </div>
              </CardFooter>
            </Card>

            {/* Review panel */}
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader
                  title="Suggested resolution"
                  description="Review the one remaining soft preference."
                  icon={<Sparkles className="h-4 w-4" aria-hidden />}
                />
                <CardContent>
                  <div className="rounded-[16px] border border-line bg-surface p-3.5">
                    <div className="flex items-center gap-2">
                      <Badge variant="neutral" dot>Soft preference</Badge>
                      <span className="text-xs font-medium text-charcoal">Suggested</span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-charcoal">
                      <span className="font-bold">Grade 10 Chemistry</span> would prefer{" "}
                      <span className="font-bold">Lab 1</span> on Thursday at 10:20, but the lab is
                      already used by Grade 11. It was placed in <span className="font-bold">Lab 2</span>{" "}
                      instead — no hard rule is broken.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => notify("Suggestion accepted — moving Grade 10 Chemistry to Lab 1 on Friday 09:20.")}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-[16px] border border-line bg-white px-3 py-2 text-xs font-bold text-charcoal hover:bg-surface"
                      >
                        <Wand2 className="h-3.5 w-3.5" aria-hidden />
                        Apply suggestion
                      </button>
                      <button
                        type="button"
                        onClick={() => notify("Suggestion dismissed. Preference remains marked for review.")}
                        className="inline-flex min-h-9 items-center rounded-[16px] border border-line bg-white px-3 py-2 text-xs font-bold text-charcoal hover:bg-surface"
                      >
                        Keep current
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader
                  title="Teacher workload check"
                  description="Key teachers in this draft"
                  action={<Badge variant="neutral">Within limits</Badge>}
                />
                <CardContent className="space-y-3.5">
                  {[
                    { name: "James Kamau", subject: "Mathematics", load: 22, cap: 24 },
                    { name: "Mary Wanjiru", subject: "Sciences", load: 18, cap: 22 },
                    { name: "Faith Njeri", subject: "English", load: 20, cap: 24 },
                  ].map((teacher) => (
                    <div key={teacher.name}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-ink">
                          {teacher.name} <span className="font-normal text-muted">· {teacher.subject}</span>
                        </span>
                        <span className="text-xs font-bold tabular-nums text-charcoal">
                          {teacher.load} / {teacher.cap}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-[16px] bg-surface">
                        <div className="h-full rounded-[16px] bg-gradient-to-r from-[#A78BFA] to-[#7C3AED]" style={{ width: `${(teacher.load / teacher.cap) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                  <p className="pt-1 text-xs text-muted">0 gaps over limit · 0 building-change conflicts</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}

      {tab === "constraints" && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <Card>
            <CardHeader
              title="Constraint weights"
              description="Balance how strictly the engine protects each scheduling preference. Hard safeguards stay at 100%."
              icon={<SlidersHorizontal className="h-4 w-4" aria-hidden />}
              action={
                <button
                  type="button"
                  onClick={() => applyPreset("cbe")}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-charcoal hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                  Reset to CBE default
                </button>
              }
            />
            <CardContent className="space-y-8">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: "cbe" as const, label: "CBE default" },
                  { id: "strict" as const, label: "Strict" },
                  { id: "lenient" as const, label: "Lenient" },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id)}
                    className={cn(
                      "inline-flex min-h-9 items-center rounded-[16px] border px-3 text-[13px] font-bold transition-colors",
                      activePreset === preset.id
                        ? "border-transparent bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-white shadow-clay-button"
                        : "border-line bg-white text-charcoal hover:bg-surface",
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
                {activePreset === "custom" && (
                  <Badge variant="neutral">Custom weights</Badge>
                )}
                <span className="ml-auto text-xs text-muted">
                  {Object.keys(weights).length} of 37+ FET types configured
                </span>
              </div>

              {constraintGroups.map((group) => (
                <section key={group.title}>
                  <div className="mb-3">
                    <h3 className="serif text-sm font-bold uppercase tracking-[0.06em] text-charcoal">{group.title}</h3>
                    <p className="text-xs text-muted">{group.caption}</p>
                  </div>
                  <ul className="divide-y divide-line rounded-[16px] border border-line">
                    {group.items.map((item) => {
                      const value = weights[item.key];
                      return (
                        <li key={item.key} className="grid gap-3 px-4 py-3.5 sm:grid-cols-[1fr_240px_56px] sm:items-center">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="serif text-[13px] font-bold text-ink">{item.label}</p>
                              {item.hard && <Badge variant="neutral">Hard safeguard</Badge>}
                            </div>
                            <p className="mt-0.5 text-xs text-muted">{item.description}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <input
                              type="range"
                              min={0}
                              max={100}
                              step={5}
                              value={value}
                              disabled={item.hard}
                              onChange={(e) => updateWeight(item.key, Number(e.target.value))}
                              aria-label={`${item.label} weight`}
                              className="h-1.5 w-full cursor-pointer appearance-none rounded-[16px] bg-line accent-charcoal disabled:cursor-not-allowed disabled:opacity-60"
                              style={{
                                background: `linear-gradient(to right, #7C3AED ${value}%, #E9E3F5 ${value}%)`,
                              }}
                            />
                            <span className="w-10 shrink-0 text-right text-sm font-bold tabular-nums text-ink">
                              {value}%
                            </span>
                          </div>
                          <div className="hidden justify-self-end sm:block">
                            <span
                              className={cn(
                                "inline-block h-2.5 w-2.5 rounded-[16px]",
                                value >= 70 ? "bg-gradient-to-br from-[#6EE7B7] to-[#059669]" : value >= 50 ? "bg-gradient-to-br from-[#FCD34D] to-[#F59E0B]" : "bg-gradient-to-br from-[#FDA4AF] to-[#E11D48]",
                              )}
                              title={value >= 90 ? "Strict" : value >= 70 ? "Balanced" : value >= 50 ? "Flexible" : "Low priority"}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </CardContent>
            <CardFooter className="flex-wrap">
              <p className="text-xs text-muted">Changes apply the next time you generate.</p>
              <Button variant="secondary" size="sm" onClick={runGeneration} disabled={generating}>
                {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Wand2 className="h-3.5 w-3.5" aria-hidden />}
                {generating ? "Generating…" : "Regenerate with these weights"}
              </Button>
            </CardFooter>
          </Card>

          <div className="space-y-4">
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-br from-[#8B5CF6] via-[#7C3AED] to-[#DB2777] px-5 py-5 text-white sm:px-7">
                <p className="text-xs font-bold uppercase tracking-wide text-white/75">Estimated satisfaction</p>
                <p className="mt-1 font-serif text-4xl font-black tracking-tight text-white">{satisfaction}%</p>
                <p className="mt-1 text-xs font-medium text-white/80">
                  {cbeMode ? "CBE mode adjustments applied" : "Standard FET weighting"}
                </p>
              </div>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted">Hard safeguards</span>
                  <Badge variant="neutral">Always enforced</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Soft preferences</span>
                  <span className="font-bold text-ink">{softPreferencesMet} need review</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted">Pathway priority</span>
                  <span className="font-bold text-ink">{pathway}</span>
                </div>
                <p className="pt-1 text-xs leading-5 text-muted">
                  {pathwayMultiplier[pathway]}. Lowering a weight lets the engine trade that
                  preference for another when a hard conflict would otherwise occur.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-2.5 text-xs leading-5 text-muted">
                <p className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-charcoal" aria-hidden />
                  <span className="serif text-sm font-bold text-charcoal">History</span>
                </p>
                <div className="mt-2 space-y-2.5">
                  {history.map((entry) => (
                    <div key={entry.id} className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-2 w-2 shrink-0 items-center rounded-full">
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            entry.status === "SOLVED" ? "bg-gradient-to-br from-[#6EE7B7] to-[#059669]" : entry.status === "TIMEOUT" ? "bg-gradient-to-br from-[#FCD34D] to-[#F59E0B]" : "bg-[#C4B5FD]",
                          )}
                          aria-hidden
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="serif text-xs font-medium text-charcoal">{entry.label}</p>
                          <Badge variant="neutral">{entry.status}</Badge>
                        </div>
                        <p className="text-[10px] text-muted">{entry.date} · {entry.duration} · {entry.pathway}</p>
                      </div>
                      <span className="text-[10px] font-bold tabular-nums text-charcoal">{entry.satisfaction}%</span>
                    </div>
                  ))}
                </div>
                <p className="pt-1 text-xs text-muted">Runs are stored with their full constraint weight snapshot.</p>
              </CardContent>
              <CardFooter className="flex-wrap">
                <p className="text-xs text-muted">Runs are stored with their full constraint weight snapshot.</p>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}

      {/* Toast */}
      <div aria-live="polite" className="pointer-events-none fixed bottom-20 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 lg:bottom-6">
        {toast && (
          <div className="pointer-events-auto flex items-start gap-2.5 rounded-[20px] border border-white/85 bg-white/90 px-4 py-3 text-sm font-bold text-ink shadow-clay-card backdrop-blur-xl">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" strokeWidth={2.5} aria-hidden />
            <p className="flex-1 leading-5">{toast}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded-full p-1 text-muted transition-colors hover:text-primary"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
