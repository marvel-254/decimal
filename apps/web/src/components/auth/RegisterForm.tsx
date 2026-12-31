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
  county: "Kericho",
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

  function slugify(value: string) {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  function validateStep(current: number) {
    const next: Record<string, string> = {};
    if (current === 0) {
      if (!form.schoolName.trim()) next.schoolName = "Enter the school name.";
      else if (!slugify(form.schoolName)) next.schoolName = "School name must include letters or numbers.";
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
    if (submitting) return;
    setSubmitting(true);
    setErrors({});

    const slug = slugify(form.schoolName.trim());

    fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        schoolName: form.schoolName.trim(),
        schoolSlug: slug,
        principalName: form.principalName.trim(),
        email: form.principalEmail.trim(),
        password: form.principalPassword,
        county: form.county,
        phone: form.principalPhone.trim(),
        schoolType: form.schoolType,
        educationLevel: form.educationLevel,
        schoolPhone: form.schoolPhone.trim(),
        schoolEmail: form.schoolEmail.trim(),
        notes: form.notes.trim(),
      }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Registration failed");
        setSubmitted(true);
        setSubmitting(false);
        window.location.assign("/dashboard");
      })
      .catch((err) => {
        setErrors({ general: err.message || "Registration failed" });
        setSubmitting(false);
      });
  }

  if (submitted) {
    return (
      <div className="mx-auto w-full max-w-lg">
        <div className="card p-8 text-center sm:p-10">
          <span className="mx-auto flex h-16 w-16 animate-clay-breathe items-center justify-center rounded-full bg-gradient-to-br from-[#6EE7B7] to-[#059669] text-white shadow-clay-button">
            <CheckCircle2 className="h-7 w-7" aria-hidden />
          </span>
          <h2 className="mt-5 font-serif text-2xl font-black tracking-tight text-ink">Registration submitted</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Thank you. We&apos;ve received the registration for{" "}
            <span className="font-bold text-ink">{form.schoolName}</span>. A platform
            administrator will review it shortly.
          </p>

          <div className="mt-6 space-y-2 text-left">
            {[
              { title: "Submitted", body: "School and principal details received", done: true },
              { title: "Pending approval", body: "Usually reviewed within 1 working day", done: false, active: true },
              { title: "Guided setup", body: "Academic structure, staff, students, finance", done: false },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-3 rounded-[20px] bg-white/70 px-4 py-3 shadow-clay-soft">
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                    item.done
                      ? "bg-gradient-to-br from-[#6EE7B7] to-[#059669] text-white"
                      : item.active
                        ? "bg-gradient-to-br from-[#FCD34D] to-[#F59E0B] text-white"
                        : "bg-white text-muted shadow-clay-soft"
                  }`}
                >
                  {item.done ? <Check className="h-3 w-3" aria-hidden /> : item.active ? <Clock className="h-3 w-3" aria-hidden /> : ""}
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{item.title}</p>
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
        <div className="col-span-full flex items-start gap-2.5 rounded-[24px] bg-pastel-red px-5 py-4 text-sm font-bold text-pastel-text-red shadow-clay-soft">
          {errors.general}
        </div>
      )}
      <aside className="lg:sticky lg:top-8">
        <Link href="/" className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3.5 py-2 text-sm font-bold text-muted shadow-clay-soft transition-colors hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to home
        </Link>
        <h1 className="mt-6 font-serif text-3xl font-black tracking-tight text-ink sm:text-4xl">
          Register your school
        </h1>
        <p className="mt-3 max-w-md text-base leading-relaxed text-muted">
          A short, guided application. Detailed setup — academic structure, staff, students and
          finance — happens after your school is approved.
        </p>

        <ol className="mt-8 space-y-3">
          {steps.map((label, index) => (
            <li key={label} className="flex items-center gap-3">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all ${
                  index < step
                    ? "bg-gradient-to-br from-[#6EE7B7] to-[#059669] text-white shadow-clay-button"
                    : index === step
                      ? "bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-white shadow-clay-button"
                      : "bg-white/80 text-muted shadow-clay-soft"
                }`}
              >
                {index < step ? <Check className="h-3.5 w-3.5" aria-hidden /> : index + 1}
              </span>
              <span className={`text-sm font-bold ${index === step ? "text-ink" : "text-muted"}`}>{label}</span>
            </li>
          ))}
        </ol>

        <div className="clay-panel mt-8 space-y-3 p-5">
          {[
            { icon: ShieldCheck, text: "Data stays isolated to your school organisation" },
            { icon: GraduationCap, text: "Supports CBE, 8-4-4 or dual-curriculum" },
            { icon: Building2, text: "Public, private and international schools" },
          ].map((item) => (
            <p key={item.text} className="flex items-start gap-2.5 text-sm font-medium text-muted">
              <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden />
              {item.text}
            </p>
          ))}
        </div>
      </aside>

      <form onSubmit={submit} className="card p-6 sm:p-8" noValidate>
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-serif text-xl font-extrabold text-ink">School details</h2>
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
                options={["Kericho", "Nairobi", "Kiambu", "Machakos", "Kajiado", "Nakuru", "Mombasa", "Kisumu", "Uasin Gishu"].map((v) => ({ label: v, value: v }))}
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
              <h2 className="font-serif text-xl font-extrabold text-ink">Principal & administration</h2>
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
            <div className="rounded-[20px] bg-[#F7F4FC] px-4 py-3 text-xs leading-5 text-muted shadow-clay-pressed-sm">
              The principal will use this email and password to sign in to the school portal.
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="font-serif text-xl font-extrabold text-ink">Review &amp; submit</h2>
              <p className="mt-1 text-sm text-muted">Check the details below before submitting your registration.</p>
            </div>
            <dl className="divide-y divide-white/70 overflow-hidden rounded-[24px] bg-white/70 text-sm shadow-clay-soft">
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
                <div key={label} className="grid grid-cols-[130px_1fr] gap-3 px-5 py-3">
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-medium text-ink">{value || "—"}</dd>
                </div>
              ))}
            </dl>
            <div className="flex items-start gap-2.5 rounded-[20px] bg-pastel-blue px-4 py-3 text-xs font-medium leading-5 text-pastel-text-blue shadow-clay-soft">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              By submitting you confirm you are authorised to register this school. Registration does
              not activate an account until a platform administrator approves it.
            </div>
          </div>
        )}

        <div className="mt-7 flex items-center justify-between gap-3 border-t border-white/70 pt-6">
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
