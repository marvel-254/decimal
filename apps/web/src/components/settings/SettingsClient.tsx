"use client";

import { useState } from "react";
import {
  Bell,
  Building2,
  CheckCircle2,
  CreditCard,
  Globe,
  GraduationCap,
  Loader2,
  Lock,
  Save,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/Input";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/lib/utils";

type Tab = "school" | "academics" | "roles" | "integrations" | "notifications";

const tabs: Array<{ id: Tab; label: string; icon: typeof Building2 }> = [
  { id: "school", label: "School profile", icon: Building2 },
  { id: "academics", label: "Academic structure", icon: GraduationCap },
  { id: "roles", label: "Roles & access", icon: Users },
  { id: "integrations", label: "Integrations", icon: Globe },
  { id: "notifications", label: "Notifications", icon: Bell },
];

const roleMatrix = [
  { role: "Principal", scope: "All school data", students: "Full", finance: "Full", timetable: "Full", staff: "Full" },
  { role: "Deputy Principal", scope: "Academics & discipline", students: "Edit", finance: "View", timetable: "Edit", staff: "View" },
  { role: "Bursar", scope: "Finance & billing", students: "View", finance: "Full", timetable: "None", staff: "View" },
  { role: "Teacher", scope: "Assigned classes", students: "Assigned", finance: "None", timetable: "View", staff: "Own" },
  { role: "Parent", scope: "Own children", students: "Own", finance: "Own", timetable: "View", staff: "None" },
];

export function SettingsClient() {
  const [tab, setTab] = useState<Tab>("school");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [profile, setProfile] = useState({
    name: "Green Valley Academy",
    type: "Private",
    county: "Nairobi",
    subCounty: "Kikuyu",
    level: "Junior & Senior School",
    phone: "+254 720 000 100",
    email: "office@greenvalley.ac.ke",
    motto: "Knowledge with character",
  });

  const [academics, setAcademics] = useState({
    curriculum: "CBE",
    termsPerYear: "3",
    periodsPerDay: "8",
    lessonMinutes: "40",
    pathwayTracking: true,
    offlineRegisters: true,
    cbeRubric: true,
  });

  const [integrations, setIntegrations] = useState({
    google: true,
    mpesa: true,
    nemis: true,
    sms: true,
  });

  const [notifications, setNotifications] = useState({
    attendance: true,
    fees: true,
    admissions: true,
    timetable: false,
    dailyDigest: true,
    weeklyBrief: true,
  });

  function save() {
    setSaving(true);
    setSaved(false);
    window.setTimeout(() => {
      setSaving(false);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 3200);
    }, 600);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="School profile, academic structure, roles, integrations and notification preferences."
        meta={
          <>
            <span>Green Valley Academy</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden />
            <span>Workspace administrator</span>
          </>
        }
        actions={
          <Button variant="primary" size="sm" onClick={save} disabled={saving}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Save className="h-3.5 w-3.5" aria-hidden />}
            {saving ? "Saving…" : "Save changes"}
          </Button>
        }
      />

      {saved && (
        <div role="status" className="flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
          Settings saved. Changes are recorded in the audit log.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Settings sections" className="h-fit rounded-lg border border-line bg-white p-1.5 shadow-xs">
          <ul className="space-y-0.5">
            {tabs.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-current={tab === item.id ? "page" : undefined}
                  className={cn(
                    "flex min-h-10 w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] font-medium transition-colors",
                    tab === item.id ? "bg-primary-soft text-primary" : "text-charcoal hover:bg-slate-50",
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" aria-hidden />
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-6">
          {tab === "school" && (
            <>
              <Card>
                <CardHeader title="School profile" description="Public and official information used on report cards and receipts." icon={<Building2 className="h-4 w-4" aria-hidden />} />
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <Input label="School name" name="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="sm:col-span-2" />
                  <Select label="School type" name="type" options={["Public", "Private", "International", "Other"].map((v) => ({ label: v, value: v }))} value={profile.type} onChange={(e) => setProfile({ ...profile, type: e.target.value })} />
                  <Select label="Education level" name="level" options={["Junior School", "Senior School", "Junior & Senior School"].map((v) => ({ label: v, value: v }))} value={profile.level} onChange={(e) => setProfile({ ...profile, level: e.target.value })} />
                  <Select label="County" name="county" options={["Nairobi", "Kiambu", "Machakos", "Kajiado", "Nakuru", "Mombasa", "Kisumu"].map((v) => ({ label: v, value: v }))} value={profile.county} onChange={(e) => setProfile({ ...profile, county: e.target.value })} />
                  <Input label="Sub-county" name="subCounty" value={profile.subCounty} onChange={(e) => setProfile({ ...profile, subCounty: e.target.value })} />
                  <Input label="School phone" name="phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                  <Input label="School email" name="email" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                  <Input label="School motto" name="motto" value={profile.motto} onChange={(e) => setProfile({ ...profile, motto: e.target.value })} className="sm:col-span-2" />
                </CardContent>
                <CardFooter>
                  <p className="text-xs text-muted">School code: GVA-2026 · Registered 2025</p>
                  <Badge variant="success" dot>Approved</Badge>
                </CardFooter>
              </Card>

              <Card className="border-red-200">
                <CardHeader title="Danger zone" description="Actions here affect the whole school workspace." icon={<Lock className="h-4 w-4 text-red-600" aria-hidden />} />
                <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[13px] font-semibold text-ink">Archive academic year 2026</p>
                    <p className="mt-0.5 text-xs text-muted">Locks Term 1–3 records as read-only. Data is retained and exportable.</p>
                  </div>
                  <Button variant="secondary" size="sm" className="shrink-0 self-start border-red-200 text-red-700 hover:bg-red-50 sm:self-center">
                    Archive year
                  </Button>
                </CardContent>
              </Card>
            </>
          )}

          {tab === "academics" && (
            <Card>
              <CardHeader title="Academic structure" description="Terms, timetable periods and CBE configuration." icon={<GraduationCap className="h-4 w-4" aria-hidden />} />
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select label="Curriculum" name="curriculum" options={[{ label: "CBE (2-6-3-3-3)", value: "CBE" }, { label: "8-4-4", value: "844" }, { label: "Dual curriculum", value: "dual" }]} value={academics.curriculum} onChange={(e) => setAcademics({ ...academics, curriculum: e.target.value })} />
                  <Select label="Terms per year" name="terms" options={["2", "3"].map((v) => ({ label: v, value: v }))} value={academics.termsPerYear} onChange={(e) => setAcademics({ ...academics, termsPerYear: e.target.value })} />
                  <Input label="Teaching periods per day" name="periods" type="number" min={4} max={12} value={academics.periodsPerDay} onChange={(e) => setAcademics({ ...academics, periodsPerDay: e.target.value })} />
                  <Input label="Lesson length (minutes)" name="lessonMinutes" type="number" min={30} max={60} value={academics.lessonMinutes} onChange={(e) => setAcademics({ ...academics, lessonMinutes: e.target.value })} />
                </div>
                <div className="space-y-4 rounded-lg border border-line bg-slate-50/60 p-4">
                  <Toggle checked={academics.pathwayTracking} onChange={(v) => setAcademics({ ...academics, pathwayTracking: v })} label="Senior School pathway tracking" description="Track STEM, Arts & Sports and Social Sciences enrolments from Grade 10." />
                  <Toggle checked={academics.offlineRegisters} onChange={(v) => setAcademics({ ...academics, offlineRegisters: v })} label="Offline attendance & marks" description="Allow teachers to record registers and marks without a connection." />
                  <Toggle checked={academics.cbeRubric} onChange={(v) => setAcademics({ ...academics, cbeRubric: v })} label="CBE mastery rubric" description="Use EE, ME, AE and BE levels instead of percentage scores for Junior School." />
                </div>
                <div className="rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs leading-5 text-blue-900">
                  Changing periods per day updates the timetable grid for the next generation run. Existing published timetables stay unchanged.
                </div>
              </CardContent>
            </Card>
          )}

          {tab === "roles" && (
            <Card className="overflow-hidden">
              <CardHeader title="Roles & access" description="Role-based access control across the school workspace." icon={<ShieldCheck className="h-4 w-4" aria-hidden />} />
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px]">
                  <caption className="sr-only">Role permission matrix</caption>
                  <thead className="border-b border-line bg-slate-50/70">
                    <tr>
                      <th scope="col" className="table-head">Role</th>
                      <th scope="col" className="table-head">Data scope</th>
                      <th scope="col" className="table-head">Students</th>
                      <th scope="col" className="table-head">Finance</th>
                      <th scope="col" className="table-head">Timetable</th>
                      <th scope="col" className="table-head">Staff</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {roleMatrix.map((row) => (
                      <tr key={row.role} className="hover:bg-slate-50/60">
                        <td className="table-cell font-semibold text-ink">{row.role}</td>
                        <td className="table-cell text-[13px] text-charcoal">{row.scope}</td>
                        <td className="table-cell text-xs text-charcoal">{row.students}</td>
                        <td className="table-cell text-xs text-charcoal">{row.finance}</td>
                        <td className="table-cell text-xs text-charcoal">{row.timetable}</td>
                        <td className="table-cell text-xs text-charcoal">{row.staff}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <CardFooter>
                <p className="text-xs text-muted">Parents only ever see their own children. Organization data is isolated.</p>
                <Button href="/staff" variant="secondary" size="sm">Manage staff roles</Button>
              </CardFooter>
            </Card>
          )}

          {tab === "integrations" && (
            <Card>
              <CardHeader title="Integrations" description="Connected services for identity, payments and communication." icon={<Globe className="h-4 w-4" aria-hidden />} />
              <CardContent className="divide-y divide-line p-0">
                {[
                  { key: "google" as const, icon: Globe, title: "Google Workspace sign-in", description: "Staff and parents sign in with Google. No separate passwords.", badge: "Connected" },
                  { key: "mpesa" as const, icon: Smartphone, title: "M-Pesa Daraja", description: "STK Push, C2B reconciliation and automatic receipts.", badge: "Connected" },
                  { key: "nemis" as const, icon: CreditCard, title: "NEMIS / Ministry returns", description: "UPI and LAN validation plus enrolment return exports.", badge: "Configured" },
                  { key: "sms" as const, icon: Bell, title: "SMS gateway", description: "Guardian alerts and announcements with delivery receipts.", badge: "Connected" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center gap-4 px-5 py-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-600">
                      <item.icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[13px] font-semibold text-ink">{item.title}</p>
                        <Badge variant="success" dot>{item.badge}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">{item.description}</p>
                    </div>
                    <div className="w-10 shrink-0">
                      <Toggle
                        checked={integrations[item.key]}
                        onChange={(v) => setIntegrations({ ...integrations, [item.key]: v })}
                        label={item.title}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
              <CardFooter>
                <p className="text-xs text-muted">Credentials are encrypted at rest and never shown in full.</p>
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                  Audit logging on
                </span>
              </CardFooter>
            </Card>
          )}

          {tab === "notifications" && (
            <Card>
              <CardHeader title="Notifications" description="Choose what lands in your inbox and on your phone." icon={<Bell className="h-4 w-4" aria-hidden />} />
              <CardContent className="space-y-5">
                {[
                  { key: "attendance" as const, label: "Attendance concerns", description: "When a learner under your care misses 3+ sessions." },
                  { key: "fees" as const, label: "Fee & payment alerts", description: "Large payments, failed STK pushes and overdue accounts." },
                  { key: "admissions" as const, label: "New applications", description: "When an application awaits your review." },
                  { key: "timetable" as const, label: "Timetable drafts", description: "When a new generation completes or finds conflicts." },
                  { key: "dailyDigest" as const, label: "Daily 7:00 AM digest", description: "A short summary of what needs attention today." },
                  { key: "weeklyBrief" as const, label: "Weekly principal brief", description: "Friday afternoon PDF summary for leadership." },
                ].map((item) => (
                  <Toggle
                    key={item.key}
                    checked={notifications[item.key]}
                    onChange={(v) => setNotifications({ ...notifications, [item.key]: v })}
                    label={item.label}
                    description={item.description}
                  />
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
