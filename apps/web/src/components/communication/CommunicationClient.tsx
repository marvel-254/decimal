"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  Megaphone,
  Send,
  Smartphone,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Toggle } from "@/components/ui/Toggle";
import type { Announcement } from "@/data/mock";
import type { Announcement as ApiAnnouncement } from "@/services/communicationService";
import { cn } from "@/lib/utils";

const templates = [
  { label: "Fee reminder", text: "Dear parent, kindly clear the outstanding Term 1 fee balance of KES {amount} before closing day. Pay via M-Pesa using your admission number as the account number." },
  { label: "Absence follow-up", text: "Dear parent, we noticed {learner} has been absent from school. Please contact the class teacher to explain the absence and arrange for missed work." },
  { label: "Meeting invitation", text: "Dear parent, you are invited to a meeting on {date} at {time} in the school hall. Your attendance is important for {learner}'s progress." },
  { label: "Pathway orientation", text: "Dear Grade 9 parent, join us for the Senior School pathway orientation on {date}. Learn how STEM, Arts & Sports and Social Sciences shape Grade 10 subject choices." },
];

const channelIcons: Record<string, typeof Smartphone> = {
  SMS: Smartphone,
  App: Bell,
  "In-app": Bell,
  "SMS · App": Smartphone,
  "SMS · WhatsApp": MessageSquare,
};

type Composer = {
  title: string;
  audience: string;
  message: string;
  channels: string[];
  schedule: boolean;
  scheduledFor: string;
};

const initialComposer: Composer = {
  title: "",
  audience: "All parents & guardians",
  message: "",
  channels: ["In-app"],
  schedule: false,
  scheduledFor: "2026-12-29T09:00",
};

export function CommunicationClient() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [statusFilter, setStatusFilter] = useState<"All" | Announcement["status"]>("All");
  const [composer, setComposer] = useState<Composer>(initialComposer);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/communication");
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = await res.json();
        if (!cancelled && Array.isArray(json.announcements)) {
          const mapped: Announcement[] = json.announcements.map((a: any) => ({
            id: a.id,
            title: a.title,
            excerpt: a.excerpt ?? "",
            audience: a.audience ?? "",
            author: a.author ?? "",
            date: a.date ?? "",
            status: a.status === "PUBLISHED" ? "Published" : a.status === "SCHEDULED" ? "Scheduled" : "Draft",
            channel: a.channel ?? "In-app",
          }));
          setItems(mapped);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load announcements");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () => (statusFilter === "All" ? items : items.filter((a) => a.status === statusFilter)),
    [items, statusFilter],
  );

  function toggleChannel(channel: string) {
    setComposer((prev) => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter((c) => c !== channel)
        : [...prev.channels, channel],
    }));
  }

  function publish(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!composer.title.trim()) next.title = "Give the announcement a clear title.";
    if (!composer.message.trim()) next.message = "Write the message guardians will receive.";
    if (!composer.channels.length) next.channels = "Choose at least one delivery channel.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSending(true);
    window.setTimeout(() => {
      const now = new Date();
      const dateLabel = now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
      const status: Announcement["status"] = composer.schedule ? "Scheduled" : "Published";
      setItems((prev) => [
        {
          id: `a-${Date.now()}`,
          title: composer.title.trim(),
          audience: composer.audience,
          author: "Grace Mwangi",
          date: composer.schedule ? composer.scheduledFor.slice(0, 10) : dateLabel,
          status,
          channel: composer.channels.join(" · "),
          excerpt: composer.message.trim(),
        },
        ...prev,
      ]);
      setComposer(initialComposer);
      setSending(false);
      setToast(status === "Scheduled" ? "Announcement scheduled." : "Announcement published to the selected channels.");
      window.setTimeout(() => setToast(null), 4200);
    }, 650);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card><p className="p-6 text-sm text-muted">Loading announcements…</p></Card>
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
        title="Communication"
        description="Targeted announcements, SMS and in-app messages to guardians, staff and learners."
        meta={
          <>
            <span>Term 1, 2026</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden />
            <span>1,176 guardians reachable</span>
          </>
        }
        actions={
          <Button variant="secondary" size="sm">
            <Users className="h-3.5 w-3.5" aria-hidden />
            Manage groups
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card className="overflow-hidden">
          <CardHeader
            title="Announcements"
            description="Published, scheduled and draft school communication."
            icon={<Megaphone className="h-4 w-4" aria-hidden />}
            action={
              <div className="flex gap-1 rounded-md bg-slate-100 p-0.5" role="tablist" aria-label="Filter announcements">
                {(["All", "Published", "Scheduled", "Draft"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={statusFilter === item}
                    onClick={() => setStatusFilter(item)}
                    className={cn(
                      "rounded px-2.5 py-1 text-xs font-semibold transition-colors",
                      statusFilter === item ? "bg-white text-ink shadow-xs" : "text-muted hover:text-charcoal",
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
            }
          />
          <ul className="divide-y divide-line">
            {filtered.map((item) => {
              const ChannelIcon = channelIcons[item.channel] ?? MessageSquare;
              return (
                <li key={item.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">{item.title}</p>
                      <p className="mt-1 text-[13px] leading-5 text-slate-600">{item.excerpt}</p>
                    </div>
                    <Badge
                      variant={item.status === "Published" ? "success" : item.status === "Scheduled" ? "info" : "neutral"}
                      dot
                    >
                      {item.status}
                    </Badge>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3 w-3" aria-hidden />
                      {item.audience}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ChannelIcon className="h-3 w-3" aria-hidden />
                      {item.channel}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3 w-3" aria-hidden />
                      {item.date}
                    </span>
                    <span className="ml-auto">By {item.author}</span>
                  </div>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-5 py-12 text-center text-sm text-muted">
                No {statusFilter.toLowerCase()} announcements yet.
              </li>
            )}
          </ul>
          <CardFooter>
            <p className="text-xs text-muted">Delivery receipts are tracked per channel.</p>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
              98.6% delivered this term
            </span>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Compose announcement" description="Reach the right people without noise." icon={<Send className="h-4 w-4" aria-hidden />} />
            <form onSubmit={publish} noValidate>
              <CardContent className="space-y-4">
                <Input
                  label="Title"
                  name="title"
                  placeholder="e.g. Term 1 closing day"
                  value={composer.title}
                  onChange={(e) => setComposer((prev) => ({ ...prev, title: e.target.value }))}
                  error={errors.title}
                  required
                />
                <Select
                  label="Audience"
                  name="audience"
                  options={[
                    "All parents & guardians",
                    "All staff",
                    "Teaching staff",
                    "Grade 7 parents",
                    "Grade 8 parents",
                    "Grade 9 parents",
                    "Grade 10–12 parents",
                    "All learners",
                  ].map((v) => ({ label: v, value: v }))}
                  value={composer.audience}
                  onChange={(e) => setComposer((prev) => ({ ...prev, audience: e.target.value }))}
                />
                <div>
                  <p className="mb-1.5 text-sm font-medium text-charcoal">Channels</p>
                  <div className="flex flex-wrap gap-2">
                    {["In-app", "SMS", "WhatsApp"].map((channel) => {
                      const active = composer.channels.includes(channel);
                      return (
                        <button
                          key={channel}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleChannel(channel)}
                          className={cn(
                            "inline-flex min-h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors",
                            active
                              ? "border-primary bg-primary-soft text-primary"
                              : "border-line bg-white text-charcoal hover:bg-slate-50",
                          )}
                        >
                          {active && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />}
                          {channel}
                        </button>
                      );
                    })}
                  </div>
                  {errors.channels && <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">{errors.channels}</p>}
                </div>
                <Textarea
                  label="Message"
                  name="message"
                  placeholder="Write a clear, short message for guardians…"
                  value={composer.message}
                  onChange={(e) => setComposer((prev) => ({ ...prev, message: e.target.value }))}
                  error={errors.message}
                  hint={`${composer.message.length} / 480 characters · ${Math.max(1, Math.ceil(composer.message.length / 160))} SMS part(s)`}
                  required
                />
                <div className="rounded-lg border border-line bg-slate-50/70 p-3">
                  <Toggle
                    checked={composer.schedule}
                    onChange={(checked) => setComposer((prev) => ({ ...prev, schedule: checked }))}
                    label="Schedule for later"
                    description="Otherwise publish immediately."
                  />
                  {composer.schedule && (
                    <div className="mt-3">
                      <Input
                        label="Publish at"
                        name="scheduledFor"
                        type="datetime-local"
                        value={composer.scheduledFor}
                        onChange={(e) => setComposer((prev) => ({ ...prev, scheduledFor: e.target.value }))}
                      />
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter>
                <p className="text-xs text-muted">Sent as Green Valley Academy</p>
                <Button type="submit" variant="accent" size="sm" disabled={sending}>
                  {sending ? (
                    <>
                      <Clock className="h-3.5 w-3.5 animate-pulse" aria-hidden />
                      Sending…
                    </>
                  ) : (
                    <>
                      {composer.schedule ? <Clock className="h-3.5 w-3.5" aria-hidden /> : <Send className="h-3.5 w-3.5" aria-hidden />}
                      {composer.schedule ? "Schedule" : "Publish now"}
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>

          <Card>
            <CardHeader title="Quick templates" description="Start from a common school message." icon={<Mail className="h-4 w-4" aria-hidden />} />
            <CardContent className="space-y-2">
              {templates.map((template) => (
                <button
                  key={template.label}
                  type="button"
                  onClick={() =>
                    setComposer((prev) => ({
                      ...prev,
                      title: prev.title || template.label,
                      message: template.text,
                    }))
                  }
                  className="flex w-full items-start justify-between gap-3 rounded-lg border border-line bg-white px-3 py-2.5 text-left transition-colors hover:border-primary/40 hover:bg-primary-soft/40"
                >
                  <span>
                    <span className="block text-[13px] font-semibold text-ink">{template.label}</span>
                    <span className="mt-0.5 line-clamp-1 block text-[11px] text-muted">{template.text}</span>
                  </span>
                  <Send className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div aria-live="polite" className="pointer-events-none fixed bottom-20 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 lg:bottom-6">
        {toast && (
          <div className="flex items-start gap-2.5 rounded-lg border border-line bg-ink px-4 py-3 text-sm text-white shadow-lg">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
            <p className="flex-1 leading-5">{toast}</p>
          </div>
        )}
      </div>
    </div>
  );
}
