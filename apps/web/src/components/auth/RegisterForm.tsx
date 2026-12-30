"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";

const steps = ["School", "Administration", "Review"];

const initialForm = {
  schoolName: "",
  schoolType: "Private",
  county: "Nairobi",
  educationLevel: "Junior & Senior School",
  schoolPhone: "",
  schoolEmail: "",
  principalName: "",
  principalPhone: "",
  principalEmail: "",
  principalPassword: "",
  notes: "",
};

export function RegisterForm() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function set<K extends keyof typeof initialForm>(key: K, value: (typeof initialForm)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  }

  function validateStep(current: number) {
    const next: Record<string, string> = {};
    if (current === 0) {
      if (!form.schoolName.trim()) next.schoolName = "Enter the school name.";
      if (!form.schoolPhone.trim()) next.schoolPhone = "Enter a school phone number.";
      if (!form.schoolEmail.trim()) next.schoolEmail = "Enter a school email address.";
      else if (!/^\S+@\S+\.\S+$/.test(form.schoolEmail)) next.schoolEmail = "Enter a valid email address.";
    }
    if (current === 1) {
      if (!form.principalName.trim()) next.principalName = "Enter the principal's full name.";
      if (!form.principalPhone.trim()) next.principalPhone = "Enter a phone number.";
      if (!form.principalEmail.trim()) next.principalEmail = "Enter the principal's email.";
      else if (!/^\S+@\S+\.\S+$/.test(form.principalEmail)) next.principalEmail = "Enter a valid email address.";
      if (!form.principalPassword || form.principalPassword.length < 8)
        next.principalPassword = "Password must be at least 8 characters.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function goNext() {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(2, s + 1));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    const slug = form.schoolName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        schoolName: form.schoolName,
        schoolSlug: slug,
        principalName: form.principalName,
        email: form.principalEmail,
        password: form.principalPassword || "password",
        county: form.county,
        phone: form.principalPhone,
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Registration failed");
        setSubmitted(true);
        setSubmitting(false);
        window.location.href = "/dashboard";
      })
      .catch((err) => {
        setErrors({ general: err.message || "Registration failed" });
        setSubmitting(false);
      });
  }

  if (submitted) {
    return (
      <div className="mx-auto w-full max-w-lg">
        <div className="card p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-md border border-line bg-pastel-green text-pastel-text-green">
            <CheckCircle2 className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-5 text-2xl font-bold tracking-tight text-ink">Registration submitted</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Thank you. We&apos;ve received the registration for{" "}
            <span className="font-semibold text-charcoal">{form.schoolName}</span>. A platform
            administrator will review it shortly.
          </p>

          <div className="mt-6 space-y-2 text-left">
            {[
              { title: "Submitted", body: "School and principal details received", done: true },
              { title: "Pending approval", body: "Usually reviewed within 1 working day", done: false, active: true },
              { title: "Guided setup", body: "Academic structure, staff, students, finance", done: false },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3 rounded-md border border-line bg-surface px-3 py-2.5">
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${
                    item.done
                      ? "bg-pastel-green text-pastel-text-green"
                      : item.active
                        ? "bg-pastel-yellow text-pastel-text-yellow"
                        : "border border-line bg-white text-muted"
                  }`}
                >
                  {item.done ? <Check className="h-3 w-3" aria-hidden /> : item.active ? <Clock className="h-3 w-3" aria-hidden /> : ""}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <p className="text-xs text-muted">{item.body}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button href="/" variant="secondary">Back to home</Button>
            <Button href="/login" variant="primary">Sign in</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
      {errors.general && (
        <div className="col-span-full flex items-start gap-2.5 rounded-md border border-line bg-pastel-red px-4 py-3 text-sm text-pastel-text-red">
          {errors.general}
        </div>
      )}
      <aside className="lg:sticky lg:top-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to home
        </Link>
        <h1 className="mt-6 text-3xl font-bold tracking-[-0.025em] text-ink sm:text-4xl">
          Register your school
        </h1>
        <p className="mt-3 max-w-md text-base leading-7 text-charcoal">
          A short, guided application. Detailed setup — academic structure, staff, students and
          finance — happens after your school is approved.
        </p>

        <ol className="mt-8 space-y-3">
          {steps.map((label, index) => (
            <li key={label} className="flex items-center gap-3">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold ${
                  index < step
                    ? "bg-pastel-green text-pastel-text-green"
                    : index === step
                      ? "bg-primary text-white"
                      : "border border-line bg-white text-muted"
                }`}
              >
                {index < step ? <Check className="h-3.5 w-3.5" aria-hidden /> : index + 1}
              </span>
              <span className={`text-sm font-semibold ${index === step ? "text-ink" : "text-muted"}`}>{label}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8 space-y-3 rounded-lg border border-line bg-surface p-4">
          {[
            { icon: ShieldCheck, text: "Data stays isolated to your school organisation" },
            { icon: GraduationCap, text: "Supports CBE, 8-4-4 or dual-curriculum" },
            { icon: Building2, text: "Public, private and international schools" },
          ].map((item) => (
            <p key={item.text} className="flex items-start gap-2.5 text-sm text-charcoal">
              <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              {item.text}
            </p>
          ))}
        </div>
      </aside>

      <form onSubmit={submit} className="card p-5 sm:p-6" noValidate>
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">School details</h2>
              <p className="mt-1 text-sm text-muted">Tell us about the school you want to bring onto Decimal.</p>
            </div>
            <Input
              label="School name"
              name="schoolName"
              placeholder="e.g. Green Valley Academy"
              value={form.schoolName}
              onChange={(e) => set("schoolName", e.target.value)}
              error={errors.schoolName}
              required
              leftIcon={<Building2 className="h-4 w-4" aria-hidden />}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="School type"
                name="schoolType"
                options={["Public", "Private", "International", "Other"].map((v) => ({ label: v, value: v }))}
                value={form.schoolType}
                onChange={(e) => set("schoolType", e.target.value)}
              />
              <Select
                label="County"
                name="county"
                options={["Nairobi", "Kiambu", "Machakos", "Kajiado", "Nakuru", "Mombasa", "Kisumu", "Uasin Gishu"].map((v) => ({ label: v, value: v }))}
                value={form.county}
                onChange={(e) => set("county", e.target.value)}
              />
            </div>
            <Select
              label="Education level"
              name="educationLevel"
              options={["Junior School", "Senior School", "Junior & Senior School"].map((v) => ({ label: v, value: v }))}
              value={form.educationLevel}
              onChange={(e) => set("educationLevel", e.target.value)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="School phone"
                name="schoolPhone"
                type="tel"
                placeholder="+254 7XX XXX XXX"
                value={form.schoolPhone}
                onChange={(e) => set("schoolPhone", e.target.value)}
                error={errors.schoolPhone}
                required
              />
              <Input
                label="School email"
                name="schoolEmail"
                type="email"
                placeholder="office@school.ac.ke"
                value={form.schoolEmail}
                onChange={(e) => set("schoolEmail", e.target.value)}
                error={errors.schoolEmail}
                required
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">Principal & administration</h2>
              <p className="mt-1 text-sm text-muted">
                This person will be the first school administrator and approve other staff accounts.
              </p>
            </div>
            <Input
              label="Principal full name"
              name="principalName"
              placeholder="e.g. Grace Mwangi"
              value={form.principalName}
              onChange={(e) => set("principalName", e.target.value)}
              error={errors.principalName}
              required
              leftIcon={<UserRound className="h-4 w-4" aria-hidden />}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Principal phone"
                name="principalPhone"
                type="tel"
                placeholder="+254 7XX XXX XXX"
                value={form.principalPhone}
                onChange={(e) => set("principalPhone", e.target.value)}
                error={errors.principalPhone}
                required
              />
              <Input
                label="Principal email"
                name="principalEmail"
                type="email"
                placeholder="principal@school.ac.ke"
                value={form.principalEmail}
                onChange={(e) => set("principalEmail", e.target.value)}
                error={errors.principalEmail}
                required
              />
            </div>
            <Input
              label="Principal password"
              name="principalPassword"
              type="password"
              placeholder="At least 8 characters"
              value={form.principalPassword}
              onChange={(e) => set("principalPassword", e.target.value)}
              error={errors.principalPassword}
              required
              hint="Used to sign in to the principal portal."
            />
            <Input
              label="Anything we should know? (optional)"
              name="notes"
              placeholder="e.g. We are transitioning from 8-4-4 to CBE in Grade 10"
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
            <div className="rounded-md border border-line bg-surface px-4 py-3 text-xs leading-5 text-muted">
              The principal will use this email and password to sign in to the school portal.
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-ink">Review &amp; submit</h2>
              <p className="mt-1 text-sm text-muted">Check the details below before submitting your registration.</p>
            </div>
            <dl className="divide-y divide-line overflow-hidden rounded-lg border border-line text-sm">
              {[
                ["School", form.schoolName],
                ["Type", form.schoolType],
                ["County", form.county],
                ["Education level", form.educationLevel],
                ["School phone", form.schoolPhone],
                ["School email", form.schoolEmail],
                ["Principal", form.principalName],
                ["Principal phone", form.principalPhone],
                ["Principal email", form.principalEmail],
                ...(form.notes ? [["Notes", form.notes]] : []),
              ].map(([label, value]) => (
                <div key={label} className="grid grid-cols-[130px_1fr] gap-3 px-4 py-2.5">
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-medium text-ink">{value || "—"}</dd>
                </div>
              ))}
            </dl>
            <div className="flex items-start gap-2.5 rounded-md border border-line bg-pastel-blue px-4 py-3 text-xs leading-5 text-pastel-text-blue">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              By submitting you confirm you are authorised to register this school. Registration does
              not activate an account until a platform administrator approves it.
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-5">
          {step > 0 ? (
            <Button type="button" variant="secondary" onClick={() => setStep((s) => s - 1)} disabled={submitting}>
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Back
            </Button>
          ) : (
            <span />
          )}
          {step < 2 ? (
            <Button type="button" variant="primary" onClick={goNext}>
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          ) : (
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
              {submitting ? "Submitting…" : "Submit registration"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
