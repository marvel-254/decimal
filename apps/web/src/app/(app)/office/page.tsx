import type { Metadata } from "next";
import {
  BookOpen,
  Building2,
  Bus,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  DoorOpen,
  FileText,
  Home,
  Library,
  Package,
  Plus,
  UserCheck,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { Avatar } from "@/components/ui/Avatar";

export const metadata: Metadata = { title: "Office" };

const calendarEvents = [
  { date: "29 Dec", title: "Senior School pathway orientation", meta: "Main hall · 09:00 · Grade 9 parents", tone: "bg-violet-50 text-violet-700" },
  { date: "31 Dec", title: "Term 1 closing day", meta: "All classes · Reports available from 14:00", tone: "bg-orange-50 text-orange-700" },
  { date: "06 Jan", title: "Term 2 opening day", meta: "All learners · 07:30", tone: "bg-primary-soft text-primary" },
  { date: "15 Jan", title: "NEMIS enrolment return due", meta: "Office · Submit to Ministry of Education", tone: "bg-emerald-50 text-emerald-700" },
];

const visitors = [
  { name: "Mary Wanjiku", purpose: "Fee payment & report collection", time: "10:12", badge: "Checked in", tone: "success" as const },
  { name: "Peter Otieno", purpose: "Meeting with Principal", time: "09:48", badge: "With Principal", tone: "info" as const },
  { name: "Supplier — Text Book Centre", purpose: "Library delivery", time: "09:15", badge: "Checked out", tone: "neutral" as const },
  { name: "Halima Hassan", purpose: "Admissions enquiry", time: "08:52", badge: "Checked out", tone: "neutral" as const },
];

const documents = [
  { title: "Term 1 calendar", updated: "Updated 18 Dec", status: "Published", meta: "PDF · 240 KB" },
  { title: "Fee structure 2026", updated: "Updated 12 Dec", status: "Published", meta: "PDF · 180 KB" },
  { title: "School rules & code of conduct", updated: "Updated 04 Nov", status: "Published", meta: "PDF · 310 KB" },
  { title: "Term 1 closing day circular", updated: "Draft · 26 Dec", status: "Draft", meta: "PDF · 120 KB" },
  { title: "NEMIS return checklist", updated: "Updated 20 Dec", status: "Published", meta: "XLSX · 48 KB" },
];

const inventory = [
  { label: "Library books", value: "4,820", detail: "62 issued this week", icon: Library },
  { label: "Lab equipment", value: "96%", detail: "4 maintenance requests", icon: Package },
  { label: "Textbooks", value: "1,240", detail: "Grade 8–10 class sets", icon: BookOpen },
  { label: "Transport routes", value: "3", detail: "142 learners served", icon: Bus },
];

export default function OfficePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Office"
        description="Front desk, calendar, documents, visitors, inventory, library, boarding and transport."
        meta={
          <>
            <span>Saturday, 27 December 2026</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden />
            <span>Office open · 08:00–16:30</span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden />
              School calendar
            </Button>
            <Button variant="accent" size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Check in visitor
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Visitors today" value="4" hint="1 currently on site" icon={<DoorOpen className="h-4 w-4" aria-hidden />} />
        <StatCard label="Events this week" value="4" hint="2 requiring parent communication" icon={<CalendarDays className="h-4 w-4" aria-hidden />} />
        <StatCard label="Open tasks" value="7" delta="3 due today" trend="down" hint="Office & compliance" icon={<ClipboardList className="h-4 w-4" aria-hidden />} />
        <StatCard label="Boarding learners" value="86" hint="Grade 9–12 · 92% occupancy" icon={<Home className="h-4 w-4" aria-hidden />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_1fr]">
        <Card>
          <CardHeader
            title="School calendar"
            description="Upcoming events and statutory dates."
            icon={<CalendarDays className="h-4 w-4" aria-hidden />}
            action={<Badge variant="neutral">Term 1, 2026</Badge>}
          />
          <ul className="divide-y divide-line">
            {calendarEvents.map((event) => (
              <li key={event.title} className="flex items-start gap-4 px-5 py-4">
                <span className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg text-center ${event.tone}`}>
                  <span className="text-[10px] font-semibold uppercase leading-none">{event.date.split(" ")[1]}</span>
                  <span className="mt-0.5 text-base font-bold leading-none">{event.date.split(" ")[0]}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-ink">{event.title}</p>
                  <p className="mt-0.5 text-xs text-muted">{event.meta}</p>
                </div>
                <button type="button" className="shrink-0 text-xs font-semibold text-primary hover:text-primary-dark">
                  Details
                </button>
              </li>
            ))}
          </ul>
          <CardFooter>
            <p className="text-xs text-muted">Events sync to the timetable, parent portal and staff calendar.</p>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader
            title="Front desk"
            description="Today&apos;s visitor log."
            icon={<UserCheck className="h-4 w-4" aria-hidden />}
            action={<Badge variant="success" dot>1 on site</Badge>}
          />
          <ul className="divide-y divide-line">
            {visitors.map((visitor) => (
              <li key={visitor.name} className="flex items-center gap-3 px-5 py-3">
                <Avatar name={visitor.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink">{visitor.name}</p>
                  <p className="truncate text-[11px] text-muted">{visitor.purpose} · {visitor.time}</p>
                </div>
                <Badge variant={visitor.tone}>{visitor.badge}</Badge>
              </li>
            ))}
          </ul>
          <CardFooter>
            <p className="text-xs text-muted">Every visitor is logged for child safeguarding.</p>
          </CardFooter>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Documents"
            description="School policies, circulars and templates."
            icon={<FileText className="h-4 w-4" aria-hidden />}
            action={
              <Button variant="secondary" size="sm">
                <Plus className="h-3.5 w-3.5" aria-hidden />
                Upload
              </Button>
            }
          />
          <ul className="divide-y divide-line">
            {documents.map((doc) => (
              <li key={doc.title} className="flex items-center gap-3 px-5 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-50 text-slate-500">
                  <FileText className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink">{doc.title}</p>
                  <p className="text-[11px] text-muted">{doc.updated} · {doc.meta}</p>
                </div>
                <Badge variant={doc.status === "Published" ? "success" : "neutral"}>{doc.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Inventory & facilities" description="Quick view across school resources." icon={<Package className="h-4 w-4" aria-hidden />} />
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {inventory.map((item) => (
                <div key={item.label} className="rounded-lg border border-line bg-slate-50/60 p-3.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white text-primary shadow-xs">
                    <item.icon className="h-4 w-4" aria-hidden />
                  </span>
                  <p className="mt-2.5 text-lg font-bold tracking-tight text-ink">{item.value}</p>
                  <p className="text-[13px] font-medium text-charcoal">{item.label}</p>
                  <p className="mt-0.5 text-[11px] text-muted">{item.detail}</p>
                </div>
              ))}
            </CardContent>
            <CardFooter>
              <p className="inline-flex items-center gap-1.5 text-xs text-muted">
                <Building2 className="h-3.5 w-3.5" aria-hidden />
                24 rooms · 3 labs · 1 ICT lab · 1 library
              </p>
              <button type="button" className="text-xs font-semibold text-primary hover:text-primary-dark">
                Manage inventory
              </button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader title="Compliance checklist" description="Term 1 statutory and safety items." icon={<CheckCircle2 className="h-4 w-4" aria-hidden />} />
            <CardContent className="space-y-2.5 text-sm">
              {[
                { label: "Fire safety inspection", done: true, meta: "Completed 14 Nov" },
                { label: "Food handler medical certificates", done: true, meta: "All 4 valid" },
                { label: "NEMIS enrolment return", done: false, meta: "Due 15 Jan 2027" },
                { label: "Child protection policy sign-off", done: true, meta: "68 of 68 staff" },
                { label: "Term 1 financial report", done: false, meta: "Due 10 Jan 2027" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      item.done ? "bg-emerald-100 text-emerald-700" : "border border-amber-300 bg-amber-50 text-amber-700"
                    }`}
                  >
                    {item.done ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <span className="text-[10px] font-bold">!</span>}
                  </span>
                  <span className="flex-1 text-[13px] font-medium text-charcoal">{item.label}</span>
                  <span className="text-[11px] text-muted">{item.meta}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
