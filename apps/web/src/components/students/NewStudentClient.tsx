"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Loader2,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { createStudent } from "@/services/studentService";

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

const initialForm = {
  admissionNumber: "",
  firstName: "",
  lastName: "",
  grade: "",
  stream: "",
  gender: "",
  pathway: "",
  upi: "",
  lan: "",
  guardianName: "",
  guardianPhone: "",
};

export function NewStudentClient() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [general, setGeneral] = useState<string | null>(null);

  function set<K extends keyof typeof initialForm>(key: K, value: (typeof initialForm)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  }

  function validate() {
    const next: Record<string, string> = {};
    if (!form.admissionNumber.trim()) next.admissionNumber = "Enter the admission number.";
    if (!form.firstName.trim()) next.firstName = "Enter the first name.";
    if (!form.lastName.trim()) next.lastName = "Enter the last name.";
    if (!form.grade) next.grade = "Select a grade.";
    if (form.guardianPhone.trim() && !/^\+?[0-9 ]{9,15}$/.test(form.guardianPhone.trim()))
      next.guardianPhone = "Enter a valid phone number.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setGeneral(null);
    if (!validate()) return;
    setSubmitting(true);
    try {
      await createStudent({
        admissionNumber: form.admissionNumber.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        grade: form.grade,
        stream: form.stream.trim() || null,
        gender: (form.gender as "F" | "M") || null,
        pathway: (form.pathway as "STEM" | "Arts & Sports" | "Social Sciences") || null,
        upi: form.upi.trim() || null,
        lan: form.lan.trim() || null,
        guardian: form.guardianName.trim() || null,
        guardianPhone: form.guardianPhone.trim() || null,
      });
      router.push("/students");
      router.refresh();
    } catch (err) {
      setGeneral(err instanceof Error ? err.message : "Failed to add learner.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
      <aside className="lg:sticky lg:top-8">
        <Link href="/students" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to learners
        </Link>
        <h1 className="mt-6 text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">Add a learner</h1>
        <p className="mt-3 max-w-md text-base leading-7 text-charcoal">
          Enrol a new learner with their CBE pathway, UPI/LAN identifiers and guardian contact. Fields
          flagged with * are required.
        </p>

        <div className="mt-8 space-y-3 rounded-lg border border-line bg-surface p-4">
          {[
            { icon: ShieldCheck, text: "UPI and LAN comply with NEMIS reporting" },
            { icon: GraduationCap, text: "Dual-curriculum ready (CBE and 8-4-4)" },
            { icon: UserRound, text: "Guardian links power fee and attendance" },
          ].map((item) => (
            <p key={item.text} className="flex items-start gap-2.5 text-sm text-charcoal">
              <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              {item.text}
            </p>
          ))}
        </div>
      </aside>

      <form onSubmit={submit} className="card p-5 sm:p-6" noValidate>
        {general && (
          <div className="mb-5 flex items-start gap-2.5 rounded-md border border-line bg-pastel-red px-4 py-3 text-sm text-pastel-text-red">
            {general}
          </div>
        )}

        <div>
          <h2 className="text-lg font-semibold text-ink">Enrolment details</h2>
          <p className="mt-1 text-sm text-muted">Statutory and admission identifiers for the learner.</p>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Admission number"
            name="admissionNumber"
            placeholder="e.g. ADM-0102"
            value={form.admissionNumber}
            onChange={(e) => set("admissionNumber", e.target.value)}
            error={errors.admissionNumber}
            required
          />
          <Input
            label="UPI number"
            name="upi"
            placeholder="Unique Personal Identifier"
            value={form.upi}
            onChange={(e) => set("upi", e.target.value)}
            hint="Issued by NEMIS for registered learners."
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="First name"
            name="firstName"
            placeholder="e.g. Awour"
            value={form.firstName}
            onChange={(e) => set("firstName", e.target.value)}
            error={errors.firstName}
            required
          />
          <Input
            label="Last name"
            name="lastName"
            placeholder="e.g. Njoroge"
            value={form.lastName}
            onChange={(e) => set("lastName", e.target.value)}
            error={errors.lastName}
            required
          />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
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
            placeholder="e.g. STEM"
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
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Select
            label="Senior School pathway"
            name="pathway"
            options={pathwayOptions}
            value={form.pathway}
            onChange={(e) => set("pathway", e.target.value)}
            hint="Leave as CBE core for Junior School."
          />
          <Input
            label="KNEC LAN"
            name="lan"
            placeholder="e.g. LAN-0102"
            value={form.lan}
            onChange={(e) => set("lan", e.target.value)}
          />
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <h2 className="text-lg font-semibold text-ink">Guardian</h2>
          <p className="mt-1 text-sm text-muted">Primary contact for attendance and fee communications.</p>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input
            label="Guardian name"
            name="guardianName"
            placeholder="e.g. Mary Wanjiku"
            value={form.guardianName}
            onChange={(e) => set("guardianName", e.target.value)}
          />
          <Input
            label="Guardian phone"
            name="guardianPhone"
            type="tel"
            placeholder="+254 7XX XXX XXX"
            value={form.guardianPhone}
            onChange={(e) => set("guardianPhone", e.target.value)}
            error={errors.guardianPhone}
          />
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
          <Button type="button" variant="secondary" href="/students">
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <CheckCircle2 className="h-4 w-4" aria-hidden />}
            {submitting ? "Saving…" : "Add learner"}
          </Button>
        </div>
      </form>
    </div>
  );
}
