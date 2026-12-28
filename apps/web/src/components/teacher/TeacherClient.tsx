"use client";

import { useState } from "react";
import {
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CloudOff,
  Download,
  FileText,
  MapPin,
  MessageSquare,
  RefreshCw,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Progress } from "@/components/ui/Progress";
import { cn } from "@/lib/utils";
import { announcements, days, periods, students, timetableGrid } from "@/data/mock";

const todayLessons = [
  { time: "08:00–08:40", subject: "Mathematics", className: "Grade 8A", room: "Room 12", status: "done" as const },
  { time: "08:40–09:20", subject: "Mathematics", className: "Grade 8B", room: "Room 12", status: "done" as const },
  { time: "10:20–11:00", subject: "Mathematics", className: "Grade 9A", room: "Room 12", status: "current" as const },
  { time: "11:00–11:40", subject: "Physics", className: "Grade 10 STEM", room: "Lab 2", status: "upcoming" as const },
  { time: "14:00–14:40", subject: "Mathematics", className: "Grade 10 STEM", room: "Room 12", status: "upcoming" as const },
];

const initialTasks = [
  { id: "t1", title: "Submit Grade 8A morning register", meta: "Due 08:15 · 40 learners", done: false, href: "#attendance" },
  { id: "t2", title: "Record Algebra end-of-strand task marks", meta: "Grade 8A & 8B · 24 of 80 entered", done: false, href: "#students" },
  { id: "t3", title: "Respond to guardian message — Brian Otieno", meta: "Attendance follow-up · 2 days ago", done: false, href: "#messages" },
  { id: "t4", title: "Upload Physics practical evidence", meta: "Grade 10 STEM · Portfolio", done: true, href: "#students" },
];

const initialAttendance: Record<string, "present" | "absent"> = Object.fromEntries(
  students.slice(0, 8).map((s) => [s.id, s.id === "s2" ? "absent" : "present"]),
);

const teacherTimetable = [
  { period: "08:00", cells: ["8A Math", "8B Math", "Prep", "8A Math", "8B Math"] },
  { period: "08:40", cells: ["8B Math", "8A Math", "8A Math", "9A Math", "Prep"] },
  { period: "09:20", cells: ["Prep", "9A Math", "8B Math", "Prep", "9A Math"] },
  { period: "10:20", cells: ["9A Math", "Prep", "9A Math", "10S Physics", "10S Math"] },
  { period: "11:00", cells: ["10S Physics", "10S Math", "Prep", "10S Math", "Club"] },
  { period: "11:40", cells: ["10S Math", "Prep", "10S Physics", "Prep", "Prep"] },
  { period: "14:00", cells: ["10S Math", "8A Math", "10S Physics", "Department", "Prep"] },
];

const toneMap: Record<string, string> = {
  Math: "bg-blue-50 text-blue-900 border-blue-200",
  Physics: "bg-orange-50 text-orange-900 border-orange-200",
  Prep: "bg-slate-50 text-slate-500 border-slate-200",
  Club: "bg-emerald-50 text-emerald-900 border-emerald-200",
  Department: "bg-violet-50 text-violet-900 border-violet-200",
};

export function TeacherClient() {
  const [tasks, setTasks] = useState(initialTasks);
  const [attendance, setAttendance] = useState(initialAttendance);
  const [offline, setOffline] = useState(false);
  const [saved, setSaved] = useState(true);

  const doneCount = tasks.filter((t) => t.done).length;
  const present = Object.values(attendance).filter((s) => s === "present").length;

  function toggleTask(id: string) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  return (
    <div className="space-y-6">
      {/* Today header */}
      <section id="today" className="scroll-mt-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-muted">Teacher portal · Saturday, 27 December 2026</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
              Good morning, Mr. Kamau
            </h1>
            <p className="mt-1 text-sm text-muted">
              3 lessons taught · 2 remaining today · Grade 8A register due.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOffline((v) => !v)}
            className={cn(
              "inline-flex h-10 items-center gap-2 self-start rounded-md border px-3 text-xs font-semibold transition-colors sm:self-auto",
              offline
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-emerald-200 bg-emerald-50 text-emerald-800",
            )}
          >
            {offline ? <WifiOff className="h-4 w-4" aria-hidden /> : <Wifi className="h-4 w-4" aria-hidden />}
            {offline ? "Offline mode — changes saved on device" : "Online — synced just now"}
          </button>
        </div>

        {offline && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <CloudOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <div className="flex-1">
              <p className="font-semibold">You&apos;re working offline</p>
              <p className="text-xs leading-5 text-amber-800">
                Attendance and marks are saved on this device. They&apos;ll sync automatically when
                the connection returns.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOffline(false)}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-900 hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden />
              Reconnect
            </button>
          </div>
        )}

        <div className="mt-5 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          {/* Today's lessons */}
          <Card>
            <CardHeader
              title="Today's lessons"
              description="Saturday timetable · 5 periods"
              icon={<CalendarDays className="h-4 w-4" aria-hidden />}
              action={<Badge variant="info">Next: 10:20 · Grade 9A</Badge>}
            />
            <ul className="divide-y divide-line">
              {todayLessons.map((lesson) => (
                <li
                  key={`${lesson.time}-${lesson.className}`}
                  className={cn(
                    "flex flex-wrap items-center gap-3 px-5 py-3.5 sm:flex-nowrap",
                    lesson.status === "current" && "bg-primary-soft/50",
                  )}
                >
                  <span className="w-[92px] shrink-0 text-xs font-semibold tabular-nums text-charcoal">
                    {lesson.time}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-semibold text-ink">{lesson.subject}</span>
                      <span className="text-xs text-muted">{lesson.className}</span>
                      {lesson.status === "current" && <Badge variant="info" dot>Now</Badge>}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                      <MapPin className="h-3 w-3" aria-hidden />
                      {lesson.room}
                    </span>
                  </span>
                  {lesson.status === "done" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                      Register marked
                    </span>
                  ) : lesson.status === "current" ? (
                    <Button href="#attendance" variant="primary" size="sm">
                      Take register
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                    </Button>
                  ) : (
                    <span className="text-xs text-muted">Upcoming</span>
                  )}
                </li>
              ))}
            </ul>
          </Card>

          {/* Tasks */}
          <Card id="tasks">
            <CardHeader
              title="Your tasks"
              description={`${doneCount} of ${tasks.length} completed`}
              action={<Badge variant={doneCount === tasks.length ? "success" : "warning"}>{tasks.length - doneCount} open</Badge>}
            />
            <div className="px-5 pt-4">
              <Progress value={Math.round((doneCount / tasks.length) * 100)} tone="primary" label="Task completion" />
            </div>
            <ul className="mt-2 divide-y divide-line">
              {tasks.map((task) => (
                <li key={task.id} className="flex items-start gap-3 px-5 py-3">
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-pressed={task.done}
                    aria-label={task.done ? `Mark "${task.title}" as not done` : `Complete "${task.title}"`}
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors",
                      task.done
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-slate-300 bg-white text-transparent hover:border-primary",
                    )}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-[13px] font-medium", task.done ? "text-slate-400 line-through" : "text-ink")}>
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">{task.meta}</p>
                  </div>
                  <a href={task.href} className="shrink-0 text-[11px] font-semibold text-primary hover:text-primary-dark">
                    Open
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* Quick attendance */}
      <section id="attendance" className="scroll-mt-24">
        <Card>
          <CardHeader
            title="Quick attendance · Grade 8A"
            description="Morning register · 40 learners · 8 shown"
            icon={<Users className="h-4 w-4" aria-hidden />}
            action={
              <div className="flex items-center gap-2">
                <Badge variant={saved ? "success" : "warning"}>{saved ? "Saved locally" : "Unsaved"}</Badge>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setSaved(true);
                    setOffline(false);
                  }}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden />
                  Submit
                </Button>
              </div>
            }
          />
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {students.slice(0, 8).map((student) => {
                const fullName = `${student.firstName} ${student.lastName}`;
                const status = attendance[student.id];
                return (
                  <button
                    key={student.id}
                    type="button"
                    aria-pressed={status === "present"}
                    aria-label={`${fullName}: ${status}. Tap to toggle`}
                    onClick={() => {
                      setAttendance((prev) => ({
                        ...prev,
                        [student.id]: prev[student.id] === "present" ? "absent" : "present",
                      }));
                      setSaved(false);
                    }}
                    className={cn(
                      "flex min-h-[52px] items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors",
                      status === "present"
                        ? "border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50"
                        : "border-red-200 bg-red-50/70 hover:bg-red-50",
                    )}
                  >
                    <Avatar name={fullName} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-ink">{fullName}</span>
                      <span className={cn("text-[11px] font-medium", status === "present" ? "text-emerald-700" : "text-red-700")}>
                        {status === "present" ? "Present" : "Absent"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-muted">
              {present} of 8 present. Works offline — saved on this device until you submit.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Timetable + students */}
      <div id="timetable" className="scroll-mt-24 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader
            title="My timetable"
            description="Week view · Term 1, 2026"
            icon={<CalendarDays className="h-4 w-4" aria-hidden />}
            action={<Badge variant="success">22 periods</Badge>}
          />
          <div className="overflow-x-auto p-4">
            <div className="min-w-[560px]">
              <div className="grid grid-cols-[58px_repeat(5,1fr)] gap-1.5">
                <div />
                {days.map((day) => (
                  <div key={day} className="rounded-md bg-ink py-1.5 text-center text-xs font-semibold text-white">
                    {day}
                  </div>
                ))}
              </div>
              {teacherTimetable.map((row, rowIndex) => (
                <div key={row.period} className="mt-1.5 grid grid-cols-[58px_repeat(5,1fr)] gap-1.5">
                  <span className="flex items-center justify-end pr-1 text-[11px] font-medium tabular-nums text-muted">
                    {row.period}
                  </span>
                  {row.cells.map((cell, dayIndex) => {
                    const kind = cell.includes("Math") ? "Math" : cell.includes("Physics") ? "Physics" : cell.includes("Club") ? "Club" : cell.includes("Department") ? "Department" : "Prep";
                    const isCurrent = days[dayIndex] === "Sat" || (dayIndex === 4 && rowIndex === 3);
                    return (
                      <div
                        key={`${row.period}-${dayIndex}`}
                        className={cn(
                          "flex min-h-[42px] items-center justify-center rounded-md border px-1.5 text-center text-[11px] font-semibold",
                          toneMap[kind],
                          isCurrent && false,
                        )}
                      >
                        {cell}
                      </div>
                    );
                  })}
                </div>
              ))}
              <p className="mt-3 text-[11px] text-muted">
                {periods.length} teaching periods per day · 40-minute lessons · Break 10:00 and lunch 12:20 protected.
              </p>
            </div>
          </div>
        </Card>

        <Card id="students" className="scroll-mt-24">
          <CardHeader
            title="My students"
            description="Grade 8A · Mathematics"
            icon={<Users className="h-4 w-4" aria-hidden />}
            action={<Button href="/academics" variant="ghost" size="sm">Gradebook</Button>}
          />
          <ul className="divide-y divide-line">
            {students.slice(0, 6).map((student) => (
              <li key={student.id} className="flex items-center gap-3 px-5 py-2.5">
                <Avatar name={`${student.firstName} ${student.lastName}`} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink">
                    {student.firstName} {student.lastName}
                  </p>
                  <p className="text-[11px] text-muted">{student.admissionNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold tabular-nums text-charcoal">{student.attendance}%</p>
                  <p className="text-[10px] text-muted">attendance</p>
                </div>
              </li>
            ))}
          </ul>
          <CardFooter>
            <span className="text-xs text-muted">40 learners in Grade 8A</span>
            <button type="button" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark">
              <BookOpen className="h-3.5 w-3.5" aria-hidden />
              Open marks entry
            </button>
          </CardFooter>
        </Card>
      </div>

      {/* Messages + profile */}
      <div id="messages" className="scroll-mt-24 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader
            title="Messages & notices"
            description="From the school office and guardians"
            icon={<MessageSquare className="h-4 w-4" aria-hidden />}
            action={<Badge variant="accent">2 unread</Badge>}
          />
          <ul className="divide-y divide-line">
            {announcements.slice(0, 3).map((item, index) => (
              <li key={item.id} className="flex items-start gap-3 px-5 py-3.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-50 text-slate-500">
                  {index === 0 ? <Bell className="h-4 w-4" aria-hidden /> : <MessageSquare className="h-4 w-4" aria-hidden />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold text-ink">{item.title}</p>
                    {index === 0 && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden />}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted">{item.excerpt}</p>
                  <p className="mt-1 text-[11px] text-muted">{item.author} · {item.date}</p>
                </div>
              </li>
            ))}
          </ul>
          <CardFooter>
            <p className="text-xs text-muted">Guardian replies route to your class teacher inbox.</p>
            <a href="/teacher#messages" className="text-xs font-semibold text-primary hover:text-primary-dark">Open all messages</a>
          </CardFooter>
        </Card>

        <Card id="profile" className="scroll-mt-24">
          <CardHeader title="My profile" description="Teacher record & TPAD" />
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar name="James Kamau" size="lg" />
              <div>
                <p className="text-[15px] font-bold text-ink">James Kamau</p>
                <p className="text-xs text-muted">Teacher · Mathematics & Physics</p>
                <p className="mt-0.5 text-[11px] text-muted">TSC 456781</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-line bg-slate-50/60 p-3">
                <dt className="text-[11px] text-muted">Weekly lessons</dt>
                <dd className="mt-0.5 text-lg font-bold text-ink">22 / 24</dd>
              </div>
              <div className="rounded-lg border border-line bg-slate-50/60 p-3">
                <dt className="text-[11px] text-muted">Classes</dt>
                <dd className="mt-0.5 text-lg font-bold text-ink">5</dd>
              </div>
            </dl>
            <div className="rounded-lg border border-line bg-slate-50/60 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-charcoal">TPAD appraisal</span>
                <span className="font-semibold text-primary">Submission window open</span>
              </div>
              <Progress value={40} className="mt-2" label="TPAD appraisal completion" />
              <p className="mt-1.5 text-[11px] text-muted">2 of 5 sections complete · Due 10 Jan 2027</p>
            </div>
            <Button variant="secondary" size="sm" className="w-full">
              <FileText className="h-3.5 w-3.5" aria-hidden />
              Open TPAD self-assessment
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-line bg-white px-4 py-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" aria-hidden />
          Offline-ready: attendance, timetable and marks work without a connection.
        </span>
        <span className="hidden items-center gap-1.5 sm:inline-flex">
          <Download className="h-3.5 w-3.5" aria-hidden />
          Last sync today at 07:55
        </span>
      </div>
    </div>
  );
}
