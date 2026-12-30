"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import {
  getStudent,
  updateStudent,
  deleteStudent,
  type Student,
} from "@/services/studentService";

const pathwayOptions = [
  { label: "CBE core (Junior School)", value: "" },
  { label: "STEM", value: "STEM" },
  { label: "Arts & Sports", value: "Arts & Sports" },
  { label: "Social Sciences", value: "Social Sciences" },
];

const gradeOptions = [
  { label: "Grade 7", value: "Grade 7" },
  { label: "Grade 8", value: "Grade 8" },
  { label: "Grade 9", value: "Grade 9" },
  { label: "Grade 10", value: "Grade 10" },
  { label: "Grade 11", value: "Grade 11" },
  { label: "Grade 12", value: "Grade 12" },
];

const genderOptions = [
  { label: "Select gender", value: "" },
  { label: "Female", value: "F" },
  { label: "Male", value: "M" },
];

const statusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Alumni", value: "alumni" },
];

interface Props {
  studentId: string;
  onSaved?: () => void;
  onDeleted?: () => void;
}

export function EditStudentClient({ studentId, onSaved, onDeleted }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    admissionNumber: "",
    firstName: "",
    lastName: "",
    grade: "",
    stream: "",
    gender: "",
    status: "active",
    pathway: "",
    upi: "",
    lan: "",
    guardian: "",
    guardianPhone: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string | null>(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    let cancelled = false;
    getStudent(studentId)
      .then((s: Student) => {
        if (cancelled) return;
        setForm({
          admissionNumber: s.admissionNumber,
          firstName: s.firstName,
          lastName: s.lastName,
          grade: s.grade,
          stream: s.stream || "",
          gender: s.gender || "",
          status: s.status || "active",
          pathway: s.pathway || "",
          upi: s.upi || "",
          lan: s.lan || "",
          guardian: s.guardian || "",
          guardianPhone: s.guardianPhone || "",
        });
      })
      .catch((err) => {
        if (!cancelled) setGeneral(err instanceof Error ? err.message : "Failed to load learner.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [studentId]);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!form.firstName.trim()) next.firstName = "Enter the first name.";
    if (!form.lastName.trim()) next.lastName = "Enter the last name.";
    if (!form.grade) next.grade = "Select a grade.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setGeneral(null);
    if (!validate()) return;
    setSaving(true);
    try {
      await updateStudent(studentId, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        grade: form.grade,
        stream: form.stream.trim() || null,
        gender: (form.gender as "F" | "M") || null,
        status: form.status as Student["status"],
        pathway: (form.pathway as "STEM" | "Arts & Sports" | "Social Sciences") || null,
        upi: form.upi.trim() || null,
        lan: form.lan.trim() || null,
        guardian: form.guardian.trim() || null,
        guardianPhone: form.guardianPhone.trim() || null,
      });
      if (onSaved) {
        onSaved();
      } else {
        router.push("/students");
        router.refresh();
      }
    } catch (err) {
      setGeneral(err instanceof Error ? err.message : "Failed to save learner.");
      setSaving(false);
    }
  }

  async function remove() {
    if (!confirm(`Delete ${form.firstName} ${form.lastName}? This cannot be undone.`)) return;
    setGeneral(null);
    try {
      await deleteStudent(studentId);
      if (onDeleted) {
        onDeleted();
      } else {
        router.push("/students");
        router.refresh();
      }
    } catch (err) {
      setGeneral(err instanceof Error ? err.message : "Failed to delete learner.");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <div className="card flex items-center gap-2 p-6 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Loading learner…
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <Link
          href="/students"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to learners
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">Edit learner</h1>
        <p className="mt-2 text-sm leading-6 text-charcoal sm:text-base">
          Update learner details, pathway and guardian contact for this record.
        </p>
      </div>

      <form onSubmit={save} className="card p-5 sm:p-6" noValidate>
      {general && (
        <div className="mb-4 flex items-start gap-2.5 rounded-[20px] border border-line bg-pastel-red px-4 py-3 text-sm text-pastel-text-red">
          {general}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="First name"
          name="firstName"
          value={form.firstName}
          onChange={(e) => set("firstName", e.target.value)}
          error={errors.firstName}
          required
        />
        <Input
          label="Last name"
          name="lastName"
          value={form.lastName}
          onChange={(e) => set("lastName", e.target.value)}
          error={errors.lastName}
          required
        />
        <Input
          label="Admission number"
          name="admissionNumber"
          value={form.admissionNumber}
          onChange={(e) => set("admissionNumber", e.target.value)}
          disabled
          hint="Admission numbers cannot be changed."
        />
        <Input
          label="UPI number"
          name="upi"
          value={form.upi}
          onChange={(e) => set("upi", e.target.value)}
        />
        <Select
          label="Grade"
          name="grade"
          options={gradeOptions}
          value={form.grade}
          onChange={(e) => set("grade", e.target.value)}
          error={errors.grade}
          required
        />
        <Input
          label="Stream"
          name="stream"
          value={form.stream}
          onChange={(e) => set("stream", e.target.value)}
        />
        <Select
          label="Gender"
          name="gender"
          options={genderOptions}
          value={form.gender}
          onChange={(e) => set("gender", e.target.value)}
        />
        <Select
          label="Status"
          name="status"
          options={statusOptions}
          value={form.status}
          onChange={(e) => set("status", e.target.value)}
        />
        <Select
          label="Senior School pathway"
          name="pathway"
          options={pathwayOptions}
          value={form.pathway}
          onChange={(e) => set("pathway", e.target.value)}
        />
        <Input
          label="KNEC LAN"
          name="lan"
          value={form.lan}
          onChange={(e) => set("lan", e.target.value)}
        />
        <Input
          label="Guardian"
          name="guardian"
          value={form.guardian}
          onChange={(e) => set("guardian", e.target.value)}
        />
        <Input
          label="Guardian phone"
          name="guardianPhone"
          type="tel"
          value={form.guardianPhone}
          onChange={(e) => set("guardianPhone", e.target.value)}
        />
      </div>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <Button type="button" variant="danger" size="sm" onClick={remove}>
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          Delete
        </Button>
        <Button type="submit" variant="primary" size="sm" disabled={saving}>
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Save className="h-3.5 w-3.5" aria-hidden />}
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
      </form>
    </div>
  );
}
