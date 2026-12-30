"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  GraduationCap,
  MoreHorizontal,
  Plus,
  Search,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Progress } from "@/components/ui/Progress";
import { StatCard } from "@/components/ui/StatCard";
import { Select } from "@/components/ui/Input";
import { getStudentStats, type Student } from "@/services/studentService";
import { formatKES, formatNumber } from "@/lib/utils";
import { downloadCsv, importCsvStudents } from "@/lib/csv";

const gradeOptions = [
  { label: "All grades", value: "all" },
  { label: "Grade 7", value: "Grade 7" },
  { label: "Grade 8", value: "Grade 8" },
  { label: "Grade 9", value: "Grade 9" },
  { label: "Grade 10", value: "Grade 10" },
  { label: "Grade 11", value: "Grade 11" },
  { label: "Grade 12", value: "Grade 12" },
];

const statusOptions = [
  { label: "All statuses", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Alumni", value: "alumni" },
];

export function StudentsClient() {
  const [query, setQuery] = useState("");
  const [grade, setGrade] = useState("all");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<Student | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [importResult, setImportResult] = useState<{ imported: number; failed: number; message?: string } | null>(null);

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (query) params.append("search", query);
      if (grade !== "all") params.append("grade", grade);
      if (status !== "all") params.append("status", status);
      params.append("page", String(page));
      params.append("limit", "20");

      const [studentsData, statsData] = await Promise.all([
        fetch(`/api/students?${params.toString()}`),
        getStudentStats().catch(() => null),
      ]);

      if (!studentsData.ok) throw new Error("Failed to fetch students");
      const data = await studentsData.json();
      setStudents(data.students);
      setTotalCount(data.totalCount);
      if (statsData) setStats(statsData);
    } catch (err: any) {
      setError(err.message || "Failed to load students");
    } finally {
      setLoading(false);
    }
  }, [query, grade, status, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  const hasFilters = query.trim() !== "" || grade !== "all" || status !== "all";

  const handleClearFilters = () => {
    setQuery("");
    setGrade("all");
    setStatus("all");
    setPage(1);
  };

  function exportCsv() {
    const headers = [
      "Admission No",
      "First Name",
      "Last Name",
      "Grade",
      "Stream",
      "Gender",
      "Status",
      "Pathway",
      "UPI",
      "LAN",
      "Guardian",
      "Guardian Phone",
      "Attendance %",
      "Fee Balance",
    ];
    const rows = students.map((s) => [
      s.admissionNumber,
      s.firstName,
      s.lastName,
      s.grade,
      s.stream ?? "",
      s.gender === "F" ? "Female" : "Male",
      s.status,
      s.pathway ?? "",
      s.upi ?? "",
      s.lan ?? "",
      s.guardian ?? "",
      s.guardianPhone ?? "",
      s.attendance,
      s.feeBalance,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, "\"\"")}"`).join(","))
      .join("\n");
    downloadCsv(csv, `learners-${new Date().toISOString().slice(0, 10)}.csv`);
  }

  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const text = String(reader.result ?? "");
      try {
        const imported = await importCsvStudents(text);
        setImportResult({ imported, failed: 0 });
        await fetchStudents();
      } catch (err) {
        setImportResult({ imported: 0, failed: 1, message: err instanceof Error ? err.message : "Import failed" });
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="space-y-10">
      <PageHeader
        title="Students"
        description="Learner records, NEMIS identifiers, streams and guardian links."
        meta={
          <>
            <span>{formatNumber(stats?.totalActive || students.length || 0)} active learners</span>
            <span className="h-1 w-1 rounded-[16px] bg-line" aria-hidden />
            <span>Term 1, 2026</span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-3.5 w-3.5" aria-hidden />
              Import CSV
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              aria-label="Import learners from CSV"
              onChange={handleImportFile}
            />
            <Button variant="secondary" size="sm" href="/students/new">
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Add learner
            </Button>
          </>
        }
      />

      {importResult && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="col-span-full flex items-start gap-2 rounded-[16px] border border-line bg-surface px-4 py-3 text-sm">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-charcoal" aria-hidden />
            <span className="flex-1 text-charcoal">
              {importResult.imported} learner{importResult.imported === 1 ? "" : "s"} imported
              {importResult.failed > 0 && `, ${importResult.failed} failed`}.
            </span>
            <span className="text-muted">{importResult.message ?? ""}</span>
            <button
              type="button"
              onClick={() => setImportResult(null)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-[16px] text-muted hover:bg-surface hover:text-charcoal"
              aria-label="Dismiss import result"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active learners"
          value={formatNumber(stats?.totalActive || 0)}
          hint="Term 1 enrolment"
          icon={<GraduationCap className="h-4 w-4" aria-hidden />}
        />
        <StatCard
          label="Inactive"
          value={formatNumber(stats?.totalInactive || 0)}
          hint="Withdrawn or inactive"
          icon={<UserRound className="h-4 w-4" aria-hidden />}
        />
        <StatCard
          label="Avg attendance"
          value={`${stats?.avgAttendance || 0}%`}
          hint="Across all learners"
          icon={<UserRound className="h-4 w-4" aria-hidden />}
        />
        <StatCard
          label="Outstanding fees"
          value={formatKES(stats?.outstandingFees || 0)}
          hint="Across fee accounts"
          icon={<UserRound className="h-4 w-4" aria-hidden />}
        />
      </div>

      <Card className="overflow-hidden">
        {/* Filter bar */}
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 gap-3 sm:grid-cols-[1fr_170px_170px]">
            <div>
              <label htmlFor="student-search" className="sr-only">Search learners</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
                <input
                  id="student-search"
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search name, admission no., UPI or guardian…"
                  className="input-base pl-9"
                />
              </div>
            </div>
            <Select
              aria-label="Filter by grade"
              options={gradeOptions}
              value={grade}
              onChange={(e) => {
                setGrade(e.target.value);
                setPage(1);
              }}
            />
            <Select
              aria-label="Filter by status"
              options={statusOptions}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="flex items-center gap-2">
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                <X className="h-3.5 w-3.5" aria-hidden />
                Clear filters
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={exportCsv}>
              <Download className="h-3.5 w-3.5" aria-hidden />
              Export
            </Button>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="space-y-3 p-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-[16px] bg-surface" />
            ))}
          </div>
        ) : error ? (
          <div className="px-4 py-16 text-center">
            <p className="serif text-sm font-bold text-charcoal">{error}</p>
            <Button variant="secondary" size="sm" className="mt-4" onClick={fetchStudents}>
              Retry
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px]">
              <caption className="sr-only">Learners enrolled at the school</caption>
              <thead className="border-b border-line bg-surface">
                <tr>
                  <th scope="col" className="table-head">Learner</th>
                  <th scope="col" className="table-head">Class</th>
                  <th scope="col" className="table-head">Pathway</th>
                  <th scope="col" className="table-head">Guardian</th>
                  <th scope="col" className="table-head">Attendance</th>
                  <th scope="col" className="table-head">Fee balance</th>
                  <th scope="col" className="table-head">Status</th>
                  <th scope="col" className="table-head text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {students.map((student) => {
                  const fullName = `${student.firstName} ${student.lastName}`;
                  return (
                    <tr key={student.id} className="group transition-colors hover:bg-surface">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <Avatar name={fullName} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold text-ink">{fullName}</p>
                            <p className="text-[11px] text-muted">{student.admissionNumber}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className="text-[13px] font-medium text-charcoal">{student.grade}</span>
                        <span className="ml-1 text-xs text-muted">{student.stream}</span>
                      </td>
                      <td className="table-cell">
                        {student.pathway ? (
                          <Badge variant="neutral" className="whitespace-nowrap">
                            {student.pathway} pathway
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted">CBE core</span>
                        )}
                      </td>
                      <td className="table-cell">
                        <p className="text-[13px] text-charcoal">{student.guardian}</p>
                        <p className="text-[11px] text-muted">{student.guardianPhone}</p>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <Progress value={student.attendance} className="w-14" />
                          <span className="text-xs font-bold tabular-nums text-charcoal">{student.attendance}%</span>
                        </div>
                      </td>
                      <td className="table-cell">
                        {student.feeBalance === 0 ? (
                          <Badge variant="neutral">Cleared</Badge>
                        ) : (
                          <span className="text-[13px] font-bold tabular-nums text-charcoal">{formatKES(student.feeBalance)}</span>
                        )}
                      </td>
                      <td className="table-cell">
                        <Badge variant="neutral" dot>
                          {student.status === "active" ? "Active" : student.status === "inactive" ? "Inactive" : "Alumni"}
                        </Badge>
                      </td>
                      <td className="table-cell text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(student)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-[16px] border border-line px-2 py-2 text-xs font-bold text-charcoal hover:bg-surface hover:text-ink"
                        >
                          View
                          <MoreHorizontal className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {students.length === 0 && !loading && (
                  <tr>
                    <td colSpan={8} className="px-4 py-16 text-center">
                      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-[16px] bg-surface text-muted">
                        <Search className="h-5 w-5" aria-hidden />
                      </span>
                      <p className="mt-3 text-sm font-bold text-ink">No learners match these filters</p>
                      <p className="mt-1 text-sm text-muted">
                        Try a different name, admission number or clear the filters.
                      </p>
                      <Button variant="secondary" size="sm" className="mt-4" onClick={handleClearFilters}>
                        Clear filters
                      </Button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-col gap-2 border-t border-line px-4 py-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Showing <span className="font-bold text-charcoal">{students.length}</span> of{" "}
            <span className="font-bold text-charcoal">{formatNumber(totalCount)}</span> learners
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 items-center gap-1 rounded-[16px] border border-line bg-white px-2.5 font-medium text-charcoal hover:bg-surface disabled:cursor-not-allowed disabled:text-charcoal/40"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden />
              Previous
            </button>
            <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] px-2 font-bold text-white shadow-clay-button">{page}</span>
            <button
              type="button"
              disabled={page * 20 >= totalCount}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex h-8 items-center gap-1 rounded-[16px] border border-line bg-white px-2.5 font-medium text-charcoal hover:bg-surface disabled:cursor-not-allowed disabled:text-charcoal/40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
        </div>
      </Card>

      {/* Learner detail drawer */}
      {selected && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`${selected.firstName} ${selected.lastName} profile`}>
          <div className="absolute inset-0 bg-[#332F3A]/35 backdrop-blur-sm" onClick={() => setSelected(null)} aria-hidden />
          <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white">
            <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div className="flex items-center gap-3">
                <Avatar name={`${selected.firstName} ${selected.lastName}`} size="lg" />
                <div className="min-w-0">
                  <h2 className="serif text-[17px] font-bold text-ink">
                    {selected.firstName} {selected.lastName}
                  </h2>
                  <p className="text-xs text-muted">
                    {selected.admissionNumber} · {selected.grade} {selected.stream}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[16px] text-muted hover:bg-surface hover:text-ink"
                aria-label="Close profile"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="scrollbar-thin flex-1 space-y-5 overflow-y-auto p-5">
              <div className="flex flex-wrap gap-2">
                <Badge variant="neutral" dot>
                  {selected.status === "active" ? "Active learner" : "Inactive"}
                </Badge>
                {selected.pathway && <Badge variant="neutral">{selected.pathway} pathway</Badge>}
                {selected.lan && <Badge variant="neutral">LAN {selected.lan}</Badge>}
              </div>

              <dl className="divide-y divide-line overflow-hidden rounded-[16px] border border-line text-sm">
                {[
                  ["UPI number", selected.upi],
                  ["KNEC LAN", selected.lan ?? "Not yet issued"],
                  ["Gender", selected.gender === "F" ? "Female" : "Male"],
                  ["Guardian", selected.guardian],
                  ["Guardian phone", selected.guardianPhone],
                ].map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[130px_1fr] gap-2 px-3.5 py-2.5">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-medium text-ink">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-[16px] border border-line bg-surface p-3.5">
                  <p className="text-xs text-muted">Attendance</p>
                  <p className="mt-1 text-xl font-bold text-ink">{selected.attendance}%</p>
                  <Progress value={selected.attendance} className="mt-2" />
                </div>
                <div className="rounded-[16px] border border-line bg-surface p-3.5">
                  <p className="text-xs text-muted">Fee balance</p>
                  <p className="mt-1 text-xl font-bold text-ink">
                    {selected.feeBalance === 0 ? "Cleared" : formatKES(selected.feeBalance)}
                  </p>
                  <Button href="/finance" variant="ghost" size="sm" className="mt-1 h-7 px-0 text-xs">
                    Open fee account
                  </Button>
                </div>
              </div>
            </div>
            <div className="flex gap-2 border-t border-line p-4">
              <Button variant="secondary" size="sm" className="flex-1" href={`/students/${selected.id}/edit`}>
                Edit record
              </Button>
              <Button variant="primary" size="sm" className="flex-1" href={`/students/${selected.id}/edit`}>
                Manage learner
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
