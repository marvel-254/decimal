"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  Check,
  Clock,
  Download,
  MessageSquare,
  Phone,
  Save,
  Users,
  X as CloseIcon,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Progress } from "@/components/ui/Progress";
import { StatCard } from "@/components/ui/StatCard";
import { Select, Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import { downloadCsv } from "@/lib/csv";
import type { AttendanceStatus } from "@/services/attendanceService";

type RegisterState = "present" | "absent" | "late" | "excused";

const STATUS_TO_STATE: Record<AttendanceStatus, RegisterState> = {
  PRESENT: "present",
  ABSENT: "absent",
  LATE: "late",
  EXCUSED: "excused",
};

const STATE_TO_STATUS: Record<RegisterState, AttendanceStatus> = {
  present: "PRESENT",
  absent: "ABSENT",
  late: "LATE",
  excused: "EXCUSED",
};

const NEXT_STATE: Record<RegisterState, RegisterState> = {
  present: "late",
  late: "absent",
  absent: "present",
  excused: "present",
};

const STATE_LABEL: Record<RegisterState, string> = {
  present: "Present",
  late: "Late",
  absent: "Absent",
  excused: "Excused",
};

const STATE_CLASSES: Record<RegisterState, string> = {
  present: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
  late: "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100",
  absent: "border-red-200 bg-red-50 text-red-800 hover:bg-red-100",
  excused: "border-violet-200 bg-violet-50 text-violet-900 hover:bg-violet-100",
};

interface RegisterRow {
  studentId: string;
  admissionNumber: string;
  name: string;
  grade: string;
  className: string;
  mark_type: string;
  status: AttendanceStatus;
  attendance_percentage: number;
  notes: string | null;
}

interface FollowUp {
  id: string;
  name: string;
  grade: string;
  admissionNumber: string;
  daysAbsent: number;
  rate: number;
  reason: string;
  phone: string;
}

function toDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function AttendanceClient() {
  const today = new Date();
  const [date, setDate] = useState<string>(toDateInput(today));
  const [markType, setMarkType] = useState<string>("MORNING");
  const [register, setRegister] = useState<RegisterRow[]>([]);
  const [stats, setStats] = useState<{ present: number; absent: number; late: number; total: number; rate: number } | null>(null);
  const [classRows, setClassRows] = useState<Array<{ class_name: string; present: number; total: number; marked: boolean }>>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(true);
  const [lastSaved, setLastSaved] = useState<number | null>(null);
  const [notified, setNotified] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (date) params.append("date", date);
      params.append("mark_type", markType);
      const [attRes, studentsRes] = await Promise.all([
        fetch(`/api/attendance?${params.toString()}`),
        fetch("/api/students?limit=200"),
      ]);
      if (!attRes.ok) throw new Error(`Request failed: ${attRes.status}`);
      const json = await attRes.json();
      const studentsJson = studentsRes.ok ? await studentsRes.json() : { students: [] };
      const records: RegisterRow[] = (json.records ?? []).map((r: any) => ({
        studentId: r.studentId ?? r.id,
        admissionNumber: r.admissionNumber ?? "",
        name: r.studentName ?? "",
        grade: r.grade ?? "",
        className: r.class_name ?? "",
        mark_type: r.mark_type ?? markType,
        status: (r.status ?? "PRESENT") as AttendanceStatus,
        attendance_percentage: r.attendance_percentage ?? 0,
        notes: r.notes ?? null,
      }));
      const recordByStudent = new Map(records.map((r) => [r.studentId, r]));
      // Seed the register with every active learner so a fresh register can be
      // marked, overlaying any existing records for the selected date/type.
      const merged: RegisterRow[] = (studentsJson.students ?? [])
        .filter((s: any) => s.status === "active")
        .map((s: any) => {
          const existing = recordByStudent.get(s.id);
          if (existing) return existing;
          return {
            studentId: s.id,
            admissionNumber: s.admissionNumber ?? "",
            name: `${s.firstName ?? ""} ${s.lastName ?? ""}`.trim(),
            grade: s.grade ?? "",
            className: s.grade ?? "",
            mark_type: markType,
            status: "PRESENT" as AttendanceStatus,
            attendance_percentage: s.attendance ?? 100,
            notes: null,
          };
        });
      setRegister(merged);
      setStats(json.stats ?? null);
      setClassRows(json.register ?? []);
      setSaved(true);
      setLastSaved(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load attendance");
    } finally {
      setLoading(false);
    }
  }, [date, markType]);

  useEffect(() => {
    load();
  }, [load]);

  // Follow-up: learners who are absent (or repeatedly absent) for the selected date.
  const followUp: FollowUp[] = useMemo(() => {
    const byLearner = new Map<string, FollowUp>();
    for (const row of register) {
      const key = row.studentId;
      const existing = byLearner.get(key);
      if (row.mark_type === markType) {
        if (!existing) {
          byLearner.set(key, {
            id: key,
            name: row.name,
            grade: row.grade,
            admissionNumber: row.admissionNumber,
            daysAbsent: row.status === "ABSENT" ? 1 : 0,
            rate: row.attendance_percentage ?? 100,
            reason: row.notes || "No guardian reason recorded",
            phone: "",
          });
        }
      }
    }
    return Array.from(byLearner.values()).filter((f) => f.daysAbsent > 0);
  }, [register, markType]);

  const absentRows = register.filter((r) => r.status === "ABSENT");
  const lateRows = register.filter((r) => r.status === "LATE");
  const presentCount = register.filter((r) => r.status === "PRESENT").length;
  const excusedCount = register.filter((r) => r.status === "EXCUSED").length;

  function setMark(row: RegisterRow, value: RegisterState) {
    setRegister((prev) =>
      prev.map((r) =>
        r.studentId === row.studentId && r.mark_type === row.mark_type
          ? { ...r, status: STATE_TO_STATUS[value] }
          : r,
      ),
    );
    setSaved(false);
  }

  async function save() {
    const entries = register
      .filter((r) => r.status)
      .map((r) => ({
        studentId: r.studentId,
        status: r.status as AttendanceStatus,
        markType: r.mark_type,
      }));
    if (entries.length === 0) {
      setError("No attendance to save for the selected date and mark type.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, entries }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to save attendance");
      }
      setSaved(true);
      setLastSaved(Date.now());
      setError(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save attendance");
    } finally {
      setSaving(false);
    }
  }

  function exportCsv() {
    const headers = ["Admission No", "Learner", "Grade", "Class", "Mark Type", "Status", "Attendance %", "Notes"];
    const rows = register.map((r) => [
      r.admissionNumber,
      r.name,
      r.grade,
      r.className,
      r.mark_type,
      r.status,
      r.attendance_percentage,
      r.notes ?? "",
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    downloadCsv(csv, `attendance-${date}-${markType.toLowerCase()}.csv`);
  }

  function notify(row: FollowUp) {
    setNotified((prev) => new Set(prev).add(row.id));
  }

  const visibleClasses = classRows;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        description="Daily registers, lesson attendance, absentee follow-up and guardian notifications."
        meta={
          <>
            <span>{new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden />
            <span>{markType === "MORNING" ? "Morning register window" : markType}</span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={exportCsv}>
              <Download className="h-3.5 w-3.5" aria-hidden />
              Export register
            </Button>
            <Button variant="accent" size="sm" onClick={save} disabled={saving || saved}>
              {saving ? <Save className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Check className="h-3.5 w-3.5" aria-hidden />}
              {saving ? "Saving…" : saved ? "Saved" : "Save attendance"}
            </Button>
          </>
        }
      />

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="ml-auto shrink-0 rounded-md px-1 text-xs font-semibold text-red-700 hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <CloseIcon />
          </button>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="grid flex-1 gap-3 sm:grid-cols-[1fr_180px]">
            <Input
              label="Date"
              name="attendance-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setSaved(false);
              }}
            />
            <Select
              label="Mark type"
              name="mark-type"
              options={[
                { label: "Morning register", value: "MORNING" },
                { label: "Lesson attendance", value: "LESSON" },
                { label: "Evening register", value: "EVENING" },
              ]}
              value={markType}
              onChange={(e) => {
                setMarkType(e.target.value);
                setSaved(false);
              }}
            />
          </div>
          <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
            <CalendarCheck className="h-3.5 w-3.5" aria-hidden />
            Refresh
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <Card><p className="p-6 text-sm text-muted">Loading registers…</p></Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Present" value={presentCount.toLocaleString()} delta={`${stats?.rate ?? 0}%`} trend="up" hint={`${markType.toLowerCase()} · ${date}`} icon={<Users className="h-4 w-4" aria-hidden />} />
            <StatCard label="Absent" value={absentRows.length.toLocaleString()} delta="Follow-up" trend="up" hint="Requires guardian reason" icon={<AlertTriangle className="h-4 w-4" aria-hidden />} />
            <StatCard label="Late" value={lateRows.length.toLocaleString()} hint="Live register" icon={<Clock className="h-4 w-4" aria-hidden />} />
            <StatCard label="Excused" value={excusedCount.toLocaleString()} hint="Valid reason on file" icon={<Check className="h-4 w-4" aria-hidden />} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <Card className="overflow-hidden">
              <CardHeader
                title="Class registers"
                description={`${visibleClasses.length} class(es) marked on ${date} · ${markType.toLowerCase()}.`}
                icon={<CalendarCheck className="h-4 w-4" aria-hidden />}
                action={
                  <Badge variant={saved ? "success" : "warning"} dot>
                    {saved ? "Saved" : "Unsaved"}
                  </Badge>
                }
              />
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px]">
                  <caption className="sr-only">Class registers for the selected date</caption>
                  <thead className="border-b border-line bg-slate-50/70">
                    <tr>
                      <th scope="col" className="table-head">Class</th>
                      <th scope="col" className="table-head">Present</th>
                      <th scope="col" className="table-head">Rate</th>
                      <th scope="col" className="table-head">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {visibleClasses.map((row) => {
                      const rate = row.total > 0 ? Math.round((row.present / row.total) * 100) : 0;
                      return (
                        <tr key={row.class_name} className="hover:bg-slate-50/60">
                          <td className="table-cell font-semibold text-ink">{row.class_name}</td>
                          <td className="table-cell tabular-nums">{row.present} / {row.total}</td>
                          <td className="table-cell">
                            <div className="flex items-center gap-2">
                              <Progress value={rate} tone={rate >= 95 ? "success" : rate >= 90 ? "primary" : "warning"} className="w-20" label={`${row.class_name} attendance`} />
                              <span className="text-xs font-medium tabular-nums">{rate}%</span>
                            </div>
                          </td>
                          <td className="table-cell">
                            <Badge variant={row.marked ? "success" : "warning"} dot>
                              {row.marked ? "Marked" : "Pending"}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                    {visibleClasses.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-4 py-12 text-center">
                          <p className="text-sm font-semibold text-ink">No classes marked yet</p>
                          <p className="mt-1 text-sm text-muted">Mark attendance for the selected date.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <CardFooter>
                <p className="text-xs text-muted">Changes are saved per learner and per mark type.</p>
                <span className="text-xs text-muted">
                  {lastSaved ? "Last synced " + new Date(lastSaved).toLocaleTimeString() : "Not synced yet"}
                </span>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader
                title="Register"
                description="Tap a learner to cycle attendance status"
                icon={<Users className="h-4 w-4" aria-hidden />}
                action={<Badge variant={saved ? "success" : "warning"}>{saved ? "Saved" : "Unsaved"}</Badge>}
              />
              <CardContent className="space-y-4">
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-2">
                    <p className="text-lg font-bold text-emerald-800">{presentCount}</p>
                    <p className="text-[11px] font-medium text-emerald-700">Present</p>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-2">
                    <p className="text-lg font-bold text-amber-900">{lateRows.length}</p>
                    <p className="text-[11px] font-medium text-amber-800">Late</p>
                  </div>
                  <div className="rounded-lg border border-red-200 bg-red-50 px-2 py-2">
                    <p className="text-lg font-bold text-red-800">{absentRows.length}</p>
                    <p className="text-[11px] font-medium text-red-700">Absent</p>
                  </div>
                  <div className="rounded-lg border border-violet-200 bg-violet-50 px-2 py-2">
                    <p className="text-lg font-bold text-violet-900">{excusedCount}</p>
                    <p className="text-[11px] font-medium text-violet-700">Excused</p>
                  </div>
                </div>
                <ul className="divide-y divide-line rounded-lg border border-line">
                  {register.map((row) => {
                    const status: RegisterState = STATUS_TO_STATE[row.status] ?? "present";
                    const next = NEXT_STATE[status];
                    return (
                      <li key={`${row.studentId}-${row.mark_type}`} className="flex items-center gap-3 px-3 py-2.5">
                        <Avatar name={row.name} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold text-ink">{row.name}</p>
                          <p className="text-[11px] text-muted">{row.admissionNumber} · {row.className}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setMark(row, next)}
                          aria-label={`${row.name}: ${STATE_LABEL[status]}. Tap to change status`}
                          className={cn(
                            "inline-flex h-8 min-w-[84px] items-center justify-center rounded-md border px-2.5 text-xs font-semibold transition-colors",
                            STATE_CLASSES[status],
                          )}
                        >
                          {STATE_LABEL[status]}
                        </button>
                      </li>
                    );
                  })}
                  {register.length === 0 && (
                    <li className="px-3 py-10 text-center text-sm text-muted">No attendance recorded for this date.</li>
                  )}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader
              title="Absence follow-up"
              description="Absent learners this period. Notify guardians in one tap."
              icon={<AlertTriangle className="h-4 w-4" aria-hidden />}
              action={<Badge variant="danger">{followUp.length} learners</Badge>}
            />
            {followUp.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm font-semibold text-ink">No absences to follow up</p>
                <p className="mt-1 text-sm text-muted">Check back after the register is complete.</p>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {followUp.map((item) => {
                  const isNotified = notified.has(item.id);
                  return (
                    <li key={item.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Avatar name={item.name} />
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-ink">{item.name}</p>
                          <p className="text-xs text-muted">{item.grade} · {item.admissionNumber} · {item.reason}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <a
                          href={`tel:${item.phone.replace(/\s/g, "")}`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-white px-3 text-xs font-semibold text-charcoal hover:bg-slate-50"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden />
                          Call
                        </a>
                        <Button
                          variant={isNotified ? "secondary" : "primary"}
                          size="sm"
                          onClick={() => notify(item)}
                        >
                          <MessageSquare className="h-3.5 w-3.5" aria-hidden />
                          {isNotified ? "Guardian notified" : "Notify guardian"}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
