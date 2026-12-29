"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  Check,
  Clock,
  Download,
  MessageSquare,
  Phone,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Progress } from "@/components/ui/Progress";
import { StatCard } from "@/components/ui/StatCard";
import { Toggle } from "@/components/ui/Toggle";
import type { Student } from "@/data/mock";
import { cn } from "@/lib/utils";

type RegisterState = "present" | "absent" | "late";

const initialMarks: Record<string, RegisterState> = {};

const followUp = [
  { name: "Victor Omondi", grade: "Grade 11 Arts", days: 5, rate: 62, reason: "No guardian reason recorded", phone: "+254 712 000 110" },
  { name: "Daniel Kiptoo", grade: "Grade 11 Social", days: 4, rate: 85, reason: "Family bereavement — guardian notified", phone: "+254 712 000 106" },
  { name: "Brian Otieno", grade: "Grade 8A", days: 3, rate: 89, reason: "No guardian reason recorded", phone: "+254 712 000 102" },
  { name: "Samuel Mutua", grade: "Grade 9A", days: 3, rate: 91, reason: "Chronic illness — clinic letter on file", phone: "+254 712 000 108" },
];

export function AttendanceClient() {
  const [marks, setMarks] = useState<Record<string, RegisterState>>(initialMarks);
  const [showUnmarkedOnly, setShowUnmarkedOnly] = useState(false);
  const [notified, setNotified] = useState<string[]>([]);
  const [saved, setSaved] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [classRows, setClassRows] = useState<Array<{ class_name: string; present: number; total: number; marked: boolean }>>([]);
  const [stats, setStats] = useState<{ present: number; absent: number; late: number; total: number; rate: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/attendance");
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = await res.json();
        if (cancelled) return;
        if (json.stats) setStats(json.stats);
        if (json.register) setClassRows(json.register);
        const studentsRes = await fetch("/api/students");
        if (studentsRes.ok) {
          const sj = await studentsRes.json();
          if (!cancelled) setStudents(sj.students ?? []);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load attendance");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const registers = useMemo(
    () =>
      classRows.map((row) => ({
        grade: row.class_name,
        present: row.present,
        total: row.total,
        marked: row.marked,
      })),
    [classRows],
  );

  const visibleRegisters = showUnmarkedOnly ? registers.filter((r) => !r.marked) : registers;
  const presentCount = stats?.present ?? 0;
  const lateCount = stats?.late ?? 0;
  const absentCount = stats?.absent ?? 0;

  function setMark(id: string, value: RegisterState) {
    setMarks((prev) => ({ ...prev, [id]: value }));
    setSaved(false);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card><p className="p-6 text-sm text-muted">Loading attendance…</p></Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card><p className="p-6 text-sm text-danger">{error}</p></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        description="Daily registers, lesson attendance, absentee follow-up and guardian notifications."
        meta={
          <>
            <span>Saturday, 27 December 2026</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden />
            <span>Morning register window</span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm">
              <Download className="h-3.5 w-3.5" aria-hidden />
              Export register
            </Button>
            <Button variant="accent" size="sm" onClick={() => setSaved(true)}>
              <Check className="h-3.5 w-3.5" aria-hidden />
              Save attendance
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Present today" value={presentCount.toLocaleString()} delta={`${stats?.rate ?? 0}%`} trend="up" hint={`${stats?.total ?? 0} marked today`} icon={<UserCheck className="h-4 w-4" aria-hidden />} />
        <StatCard label="Absent" value={absentCount.toLocaleString()} delta="Live" trend="up" hint="Requires guardian follow-up" icon={<UserX className="h-4 w-4" aria-hidden />} />
        <StatCard label="Late arrivals" value={lateCount.toLocaleString()} hint="Live register" icon={<Clock className="h-4 w-4" aria-hidden />} />
        <StatCard label="Follow-up cases" value={absentCount.toLocaleString()} hint="Absent learners" icon={<AlertTriangle className="h-4 w-4" aria-hidden />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader
            title="Class registers"
            description="6 of 8 classes have submitted their morning register."
            icon={<CalendarCheck className="h-4 w-4" aria-hidden />}
            action={
              <div className="w-44">
                <Toggle checked={showUnmarkedOnly} onChange={setShowUnmarkedOnly} label="Unmarked only" />
              </div>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px]">
              <caption className="sr-only">Today&apos;s class registers</caption>
              <thead className="border-b border-line bg-slate-50/70">
                <tr>
                  <th scope="col" className="table-head">Class</th>
                  <th scope="col" className="table-head">Present</th>
                  <th scope="col" className="table-head">Rate</th>
                  <th scope="col" className="table-head">Status</th>
                  <th scope="col" className="table-head text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visibleRegisters.map((row) => {
                  const rate = Math.round((row.present / row.total) * 100);
                  return (
                    <tr key={row.grade} className="hover:bg-slate-50/60">
                      <td className="table-cell font-semibold text-ink">{row.grade}</td>
                      <td className="table-cell tabular-nums">{row.present} / {row.total}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <Progress value={rate} tone={rate >= 95 ? "success" : rate >= 90 ? "primary" : "warning"} className="w-20" label={`${row.grade} attendance`} />
                          <span className="text-xs font-medium tabular-nums">{rate}%</span>
                        </div>
                      </td>
                      <td className="table-cell">
                        <Badge variant={row.marked ? "success" : "warning"} dot>
                          {row.marked ? "Marked" : "Pending"}
                        </Badge>
                      </td>
                      <td className="table-cell text-right">
                        <button
                          type="button"
                          className="text-xs font-semibold text-primary hover:text-primary-dark"
                        >
                          {row.marked ? "Review" : "Mark register"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {visibleRegisters.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center">
                      <p className="text-sm font-semibold text-ink">All registers are marked</p>
                      <p className="mt-1 text-sm text-muted">Great — nothing left to submit for today.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <CardFooter>
            <p className="text-xs text-muted">Registers work offline and sync when connection returns.</p>
            <span className="text-xs text-muted">Last synced 2 min ago</span>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader
            title="Grade 8A · Morning register"
            description="Tap a learner to cycle attendance status"
            icon={<Users className="h-4 w-4" aria-hidden />}
            action={<Badge variant={saved ? "success" : "warning"}>{saved ? "Saved" : "Unsaved"}</Badge>}
          />
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-2">
                <p className="text-lg font-bold text-emerald-800">{presentCount}</p>
                <p className="text-[11px] font-medium text-emerald-700">Present</p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-2">
                <p className="text-lg font-bold text-amber-900">{lateCount}</p>
                <p className="text-[11px] font-medium text-amber-800">Late</p>
              </div>
              <div className="rounded-lg border border-red-200 bg-red-50 px-2 py-2">
                <p className="text-lg font-bold text-red-800">{absentCount}</p>
                <p className="text-[11px] font-medium text-red-700">Absent</p>
              </div>
            </div>
            <ul className="divide-y divide-line rounded-lg border border-line">
              {students.slice(0, 8).map((student) => {
                const status = marks[student.id];
                const fullName = `${student.firstName} ${student.lastName}`;
                const next: RegisterState = status === "present" ? "late" : status === "late" ? "absent" : "present";
                return (
                  <li key={student.id} className="flex items-center gap-3 px-3 py-2.5">
                    <Avatar name={fullName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-ink">{fullName}</p>
                      <p className="text-[11px] text-muted">{student.admissionNumber}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMark(student.id, next)}
                      aria-label={`${fullName}: ${status}. Tap to change status`}
                      className={cn(
                        "inline-flex h-8 min-w-[84px] items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-colors",
                        status === "present" && "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
                        status === "late" && "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100",
                        status === "absent" && "border-red-200 bg-red-50 text-red-800 hover:bg-red-100",
                      )}
                    >
                      {status === "present" ? "Present" : status === "late" ? "Late" : "Absent"}
                    </button>
                  </li>
                );
              })}
            </ul>
            <Button variant="primary" size="sm" className="w-full" onClick={() => setSaved(true)}>
              <Check className="h-3.5 w-3.5" aria-hidden />
              Submit morning register
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Absence follow-up"
          description="Learners with 3 or more absences this week. Notify guardians in one tap."
          icon={<AlertTriangle className="h-4 w-4" aria-hidden />}
          action={<Badge variant="danger">12 learners</Badge>}
        />
        <ul className="divide-y divide-line">
          {followUp.map((item) => {
            const isNotified = notified.includes(item.name);
            return (
              <li key={item.name} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar name={item.name} />
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-muted">{item.grade} · {item.reason}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 sm:w-64">
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-[11px] text-muted">
                      <span>{item.days} days absent</span>
                      <span className="font-semibold text-charcoal">{item.rate}%</span>
                    </div>
                    <Progress value={item.rate} tone={item.rate < 80 ? "danger" : item.rate < 90 ? "warning" : "primary"} className="mt-1" />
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
                    onClick={() => setNotified((prev) => (isNotified ? prev : [...prev, item.name]))}
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden />
                    {isNotified ? "Guardian notified" : "Notify guardian"}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
