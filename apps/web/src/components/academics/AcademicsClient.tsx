"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  GraduationCap,
  Plus,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { StatCard } from "@/components/ui/StatCard";
import { Select } from "@/components/ui/Input";
import type { LearningArea } from "@/services/academicsService";

type AreaRow = LearningArea & { mastery?: number; assessments?: number };
import { cn } from "@/lib/utils";

const grades = ["Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"];
const rubric = [
  { code: "EE", label: "Exceeding Expectation", tone: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  { code: "ME", label: "Meeting Expectation", tone: "bg-blue-100 text-blue-800 border-blue-200" },
  { code: "AE", label: "Approaching Expectation", tone: "bg-amber-100 text-amber-900 border-amber-200" },
  { code: "BE", label: "Below Expectation", tone: "bg-red-100 text-red-800 border-red-200" },
];

const assessments = [
  { title: "Algebra end-of-strand task", area: "Mathematics · Grade 8", type: "Performance task", due: "03 Jan 2026", submitted: 32, total: 40, status: "In progress" },
  { title: "Reading fluency portfolio", area: "English · Grade 8", type: "Portfolio evidence", due: "05 Jan 2026", submitted: 28, total: 40, status: "In progress" },
  { title: "Ecosystems investigation", area: "Integrated Science · Grade 8", type: "Practical", due: "08 Jan 2026", submitted: 12, total: 40, status: "Open" },
  { title: "Mazoezi ya uandishi", area: "Kiswahili · Grade 8", type: "Written assessment", due: "20 Dec 2025", submitted: 40, total: 40, status: "Marked" },
];

export function AcademicsClient() {
  const [grade, setGrade] = useState("Grade 8");
  const [areas, setAreas] = useState<AreaRow[]>([]);
  const [assessmentList, setAssessmentList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/academics");
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = await res.json();
        if (cancelled) return;
        if (Array.isArray(json.learningAreas)) setAreas(json.learningAreas);
        if (Array.isArray(json.assessments)) setAssessmentList(json.assessments);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load academics data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const areasForGrade = useMemo(() => {
    const matching = areas.filter((a) => a.grade === grade);
    const base = matching.length ? matching : areas.slice(0, 4);
    return base.map((area) => {
      const related = assessmentList.filter(
        (a: any) => a.subject === area.name && a.grade === area.grade,
      );
      const mastery =
        related.length > 0
          ? Math.round(related.reduce((s: number, a: any) => s + Number(a.mastery ?? a.score ?? 0), 0) / related.length)
          : 0;
      return { ...area, mastery, assessments: related.length };
    });
  }, [areas, grade, assessmentList]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Card><p className="p-6 text-sm text-muted">Loading academics…</p></Card>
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
        title="Academics"
        description="CBE learning areas, strands, assessments and mastery records across Junior and Senior School."
        meta={
          <>
            <span>2-6-3-3-3 structure</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden />
            <span>Term 1, 2026</span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm">
              <Download className="h-3.5 w-3.5" aria-hidden />
              Export report cards
            </Button>
            <Button variant="accent" size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Record assessment
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Learning areas" value={String(areas.length)} hint="Mapped to KICD curriculum designs" icon={<BookOpen className="h-4 w-4" aria-hidden />} />
        <StatCard label="Assessments this term" value={String(assessmentList.length)} delta="Live" trend="down" hint="Across Junior School" icon={<ClipboardList className="h-4 w-4" aria-hidden />} />
        <StatCard label="Mastery average" value={`${Math.round(areasForGrade.reduce((s, a) => s + a.mastery, 0) / Math.max(areasForGrade.length, 1))}%`} delta="Live" trend="up" hint="Weighted across strands" icon={<Award className="h-4 w-4" aria-hidden />} />
        <StatCard label="Report cards ready" value="18 / 28" hint="10 streams closing this week" icon={<FileText className="h-4 w-4" aria-hidden />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <Card>
          <CardHeader
            title="Learning areas & mastery"
            description="Average mastery per learning area, with strand focus."
            icon={<BookOpen className="h-4 w-4" aria-hidden />}
            action={
              <div className="w-36">
                <Select
                  aria-label="Select grade"
                  options={grades.map((g) => ({ label: g, value: g }))}
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                />
              </div>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px]">
              <caption className="sr-only">Learning area mastery for {grade}</caption>
              <thead className="border-b border-line bg-slate-50/70">
                <tr>
                  <th scope="col" className="table-head">Learning area</th>
                  <th scope="col" className="table-head">Current strand</th>
                  <th scope="col" className="table-head">Mastery</th>
                  <th scope="col" className="table-head text-right">Assessments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {areasForGrade.map((area) => (
                  <tr key={area.name} className="hover:bg-slate-50/60">
                    <td className="table-cell">
                      <p className="font-semibold text-ink">{area.name}</p>
                      <p className="text-[11px] text-muted">{area.grade}</p>
                    </td>
                    <td className="table-cell text-[13px] text-charcoal">{area.strand}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <Progress
                          value={area.mastery}
                          tone={area.mastery >= 80 ? "success" : area.mastery >= 70 ? "primary" : "warning"}
                          className="w-24"
                          label={`${area.name} mastery`}
                        />
                        <span className="text-xs font-semibold tabular-nums text-charcoal">{area.mastery}%</span>
                      </div>
                    </td>
                    <td className="table-cell text-right tabular-nums text-charcoal">{area.assessments}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <CardFooter>
            <p className="text-xs text-muted">Mastery is aggregated from EE, ME, AE and BE rubric scores.</p>
            <Badge variant="info">CBE rubric</Badge>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Mastery rubric" description="How competency levels are recorded" icon={<Award className="h-4 w-4" aria-hidden />} />
            <CardContent className="space-y-2.5">
              {rubric.map((level) => (
                <div key={level.code} className="flex items-center gap-3 rounded-lg border border-line bg-slate-50/60 px-3 py-2.5">
                  <span className={cn("inline-flex h-9 w-11 shrink-0 items-center justify-center rounded-md border text-xs font-bold", level.tone)}>
                    {level.code}
                  </span>
                  <span className="text-[13px] font-medium text-charcoal">{level.label}</span>
                </div>
              ))}
              <p className="pt-1 text-xs leading-5 text-muted">
                Mastery is descriptive, not ranked. Report cards show evidence and next steps for each learning area.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader title="Senior School pathways" description="Grade 10–12 pathway enrolment" icon={<GraduationCap className="h-4 w-4" aria-hidden />} />
            <CardContent className="space-y-4">
              {[
                { name: "STEM", count: 168, share: 46, tone: "bg-primary" },
                { name: "Arts & Sports", count: 112, share: 31, tone: "bg-violet-500" },
                { name: "Social Sciences", count: 84, share: 23, tone: "bg-emerald-500" },
              ].map((pathway) => (
                <div key={pathway.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-charcoal">{pathway.name}</span>
                    <span className="text-xs tabular-nums text-muted">{pathway.count} learners · {pathway.share}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${pathway.tone}`} style={{ width: `${pathway.share}%` }} />
                  </div>
                </div>
              ))}
              <div className="flex items-start gap-2 rounded-lg border border-violet-200 bg-violet-50/70 px-3 py-2.5 text-xs leading-5 text-violet-900">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                Pathway enrolment feeds directly into timetable generation — STEM learners get protected lab blocks.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader
          title="Active assessments"
          description="Assessment tasks open for marking and evidence upload."
          icon={<ClipboardList className="h-4 w-4" aria-hidden />}
          action={<Button href="/timetable" variant="ghost" size="sm">View timetable</Button>}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <caption className="sr-only">Active assessments</caption>
            <thead className="border-b border-line bg-slate-50/70">
              <tr>
                <th scope="col" className="table-head">Assessment</th>
                <th scope="col" className="table-head">Type</th>
                <th scope="col" className="table-head">Due</th>
                <th scope="col" className="table-head">Submissions</th>
                <th scope="col" className="table-head">Status</th>
                <th scope="col" className="table-head text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {assessmentList.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted">
                    No assessment records yet.
                  </td>
                </tr>
              )}
              {assessmentList.map((item: any) => (
                <tr key={item.title} className="hover:bg-slate-50/60">
                  <td className="table-cell">
                    <p className="text-[13px] font-semibold text-ink">{item.title}</p>
                    <p className="text-[11px] text-muted">{item.subject} · {item.grade}</p>
                  </td>
                  <td className="table-cell text-[13px] text-charcoal">{item.strand || "—"}</td>
                  <td className="table-cell text-xs text-muted">{item.assessment_date || "—"}</td>
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <Progress value={Math.round(Number(item.mastery ?? item.score ?? 0))} tone={Number(item.mastery ?? item.score ?? 0) >= 80 ? "success" : Number(item.mastery ?? item.score ?? 0) >= 70 ? "primary" : "warning"} className="w-16" label={`${item.title} mastery`} />
                      <span className="text-xs tabular-nums text-charcoal">{item.mastery ?? item.score ?? 0} / {item.max_score ?? 100}</span>
                    </div>
                  </td>
                  <td className="table-cell">
                    <Badge variant={Number(item.mastery ?? item.score ?? 0) >= 80 ? "success" : Number(item.mastery ?? item.score ?? 0) >= 70 ? "info" : "warning"} dot>
                      {Number(item.mastery ?? item.score ?? 0) >= 80 ? "Exceeding" : Number(item.mastery ?? item.score ?? 0) >= 70 ? "Meeting" : "Approaching"}
                    </Badge>
                  </td>
                  <td className="table-cell text-right">
                    <button type="button" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-dark">
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                        View results
                      </>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
