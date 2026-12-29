"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  CalendarOff,
  Download,
  Mail,
  MoreHorizontal,
  Plus,
  Search,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Progress } from "@/components/ui/Progress";
import { StatCard } from "@/components/ui/StatCard";
import { Select } from "@/components/ui/Input";
import type { StaffMember } from "@/data/mock";

// Map the /api/staff response (firstName/lastName + qualifiedSubjects)
// onto the shape the staff UI expects (name + subjects).
function mapStaff(raw: any): StaffMember {
  return {
    id: raw.id,
    name: `${raw.firstName ?? ""} ${raw.lastName ?? ""}`.trim(),
    role: raw.role ?? "Teacher",
    tscNumber: raw.idNumber ?? "—",
    subjects: raw.qualifiedSubjects ?? [],
    lessonsPerWeek: 0,
    targetLessons: 0,
    status: raw.status === "inactive" ? "on leave" : "active",
    email: raw.email ?? "",
  };
}

const roleOptions = [
  { label: "All roles", value: "all" },
  { label: "Teaching staff", value: "Teaching" },
  { label: "HODs", value: "HOD" },
  { label: "Non-teaching", value: "Finance" },
];

export function StaffClient() {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");

  const [data, setData] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/staff");
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = (await res.json()) as { staff?: any[] };
        if (!cancelled) setData((json.staff ?? []).map(mapStaff));
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load staff");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((member) => {
      const matchesQuery =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.subjects.some((s) => s.toLowerCase().includes(q)) ||
        member.tscNumber.toLowerCase().includes(q);
      const matchesRole =
        role === "all" ||
        (role === "Teaching" && member.role === "Teacher") ||
        (role === "HOD" && member.role.startsWith("HOD")) ||
        (role === "Finance" && member.role.includes("Finance"));
      return matchesQuery && matchesRole;
    });
  }, [query, role, data]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Card><p className="p-6 text-sm text-muted">Loading staff…</p></Card>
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

  const teaching = data.filter((m) => m.lessonsPerWeek > 0);
  const totalLessons = teaching.reduce((sum, m) => sum + m.lessonsPerWeek, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff"
        description="Teaching and non-teaching staff, TSC numbers, subject allocations, workload and leave."
        meta={
          <>
            <span>{data.length} staff members</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden />
            <span>Term 1, 2026</span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm">
              <Download className="h-3.5 w-3.5" aria-hidden />
              Export staff list
            </Button>
            <Button variant="accent" size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Add staff member
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total staff" value="68" delta="+3" trend="up" hint="62 teaching · 6 support" icon={<Users className="h-4 w-4" aria-hidden />} />
        <StatCard label="Present today" value="66 / 68" hint="97.1% attendance" icon={<Briefcase className="h-4 w-4" aria-hidden />} />
        <StatCard label="On leave" value="2" hint="Cover assigned for 4 periods" icon={<CalendarOff className="h-4 w-4" aria-hidden />} />
        <StatCard label="Lessons allocated" value="428 / 446" hint="96% of weekly teaching load" icon={<Users className="h-4 w-4" aria-hidden />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="staff-search" className="sr-only">Search staff</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
                <input
                  id="staff-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, subject or TSC number…"
                  className="input-base pl-9"
                />
              </div>
            </div>
            <div className="w-full sm:w-44">
              <Select aria-label="Filter by role" options={roleOptions} value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <caption className="sr-only">Staff directory</caption>
              <thead className="border-b border-line bg-slate-50/70">
                <tr>
                  <th scope="col" className="table-head">Staff member</th>
                  <th scope="col" className="table-head">Role</th>
                  <th scope="col" className="table-head">Subjects</th>
                  <th scope="col" className="table-head">Workload</th>
                  <th scope="col" className="table-head">Status</th>
                  <th scope="col" className="table-head text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((member) => {
                  const load = member.targetLessons ? Math.round((member.lessonsPerWeek / member.targetLessons) * 100) : 0;
                  return (
                    <tr key={member.id} className="hover:bg-slate-50/60">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <Avatar name={member.name} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-ink">{member.name}</p>
                            <p className="flex items-center gap-1 text-[11px] text-muted">
                              <Mail className="h-3 w-3" aria-hidden />
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <p className="text-[13px] font-medium text-charcoal">{member.role}</p>
                        <p className="text-[11px] text-muted">{member.tscNumber}</p>
                      </td>
                      <td className="table-cell">
                        {member.subjects.length ? (
                          <div className="flex flex-wrap gap-1">
                            {member.subjects.map((subject) => (
                              <span key={subject} className="rounded border border-line bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-charcoal">
                                {subject}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-muted">Non-teaching</span>
                        )}
                      </td>
                      <td className="table-cell">
                        {member.targetLessons ? (
                          <div className="flex items-center gap-2">
                            <Progress value={load} tone={load >= 95 ? "warning" : "primary"} className="w-16" label={`${member.name} workload`} />
                            <span className="whitespace-nowrap text-xs font-medium tabular-nums text-charcoal">
                              {member.lessonsPerWeek} / {member.targetLessons}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted">—</span>
                        )}
                      </td>
                      <td className="table-cell">
                        <Badge variant={member.status === "active" ? "success" : "warning"} dot>
                          {member.status === "active" ? "Active" : "On leave"}
                        </Badge>
                      </td>
                      <td className="table-cell text-right">
                        <button
                          type="button"
                          aria-label={`Actions for ${member.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-ink"
                        >
                          <MoreHorizontal className="h-4 w-4" aria-hidden />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted">
                      No staff members match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <CardFooter>
            <p className="text-xs text-muted">
              Showing {filtered.length} of {data.length} staff members
            </p>
            <span className="text-xs text-muted">{totalLessons} lessons allocated this week</span>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Absent today" description="Cover arrangements for lessons" action={<Badge variant="warning">2 staff</Badge>} />
            <ul className="divide-y divide-line">
              {[
                { name: "David Mutua", reason: "Approved leave · History & Social Studies", cover: "Cover: 2 periods assigned to S. Achieng" },
                { name: "Peter Ochieng", reason: "Sick leave · Physics", cover: "Cover: 2 periods assigned to M. Wanjiru" },
              ].map((item) => (
                <li key={item.name} className="flex items-start gap-3 px-5 py-3.5">
                  <Avatar name={item.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-muted">{item.reason}</p>
                    <p className="mt-1 text-[11px] font-medium text-primary">{item.cover}</p>
                  </div>
                </li>
              ))}
            </ul>
            <CardFooter>
              <span className="text-xs text-muted">Cover auto-checked for conflicts</span>
              <a href="/timetable" className="text-xs font-semibold text-primary hover:text-primary-dark">Open timetable</a>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader title="Departments" description="Staff distribution by department" />
            <CardContent className="space-y-4">
              {[
                { name: "Sciences & Mathematics", count: 16, share: 26 },
                { name: "Languages", count: 12, share: 19 },
                { name: "Humanities", count: 10, share: 16 },
                { name: "Technical & Creative", count: 14, share: 23 },
                { name: "Support & administration", count: 10, share: 16 },
              ].map((dept) => (
                <div key={dept.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-charcoal">{dept.name}</span>
                    <span className="text-xs font-semibold tabular-nums text-muted">{dept.count}</span>
                  </div>
                  <Progress value={dept.share} className="mt-1.5" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
