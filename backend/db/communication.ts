/**
 * Parent & Stakeholder Communication (Module 8) shared backend service.
 *
 * Table: announcements (migration 003).
 *
 * Supports parent portal announcements, school notifications, and a
 * gateway surface for bulk SMS/WhatsApp (dispatched via the SMS/Twilio
 * module when configured).
 *
 * All queries are tenant-scoped by organization_id.
 */
import { getSql } from "./client";

export type AnnouncementStatus = "DRAFT" | "SCHEDULED" | "PUBLISHED";
export type AnnouncementChannel = "In-app" | "SMS" | "WhatsApp" | "Email";

export interface Announcement {
  id: string;
  organizationId: string;
  title: string;
  excerpt: string | null;
  audience: string | null;
  author: string | null;
  channel: AnnouncementChannel;
  status: AnnouncementStatus;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnnouncementInput {
  title: string;
  excerpt?: string | null;
  audience?: string | null;
  author?: string | null;
  channel?: AnnouncementChannel;
  status?: AnnouncementStatus;
  date?: string | null;
}

export interface ParentContact {
  id: string;
  organizationId: string;
  studentId: string;
  studentName: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
  guardianEmail: string | null;
  language: "en" | "sw";
  smsOptIn: boolean;
  whatsappOptIn: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ParentContactInput {
  studentId: string;
  guardianName?: string | null;
  guardianPhone?: string | null;
  guardianEmail?: string | null;
  language?: "en" | "sw";
  smsOptIn?: boolean;
  whatsappOptIn?: boolean;
}

/* ---------- Announcements ---------- */

export async function listAnnouncements(
  organizationId: string,
  status?: AnnouncementStatus,
): Promise<Announcement[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id AS "organizationId", title, excerpt,
           audience, author, channel, status,
           date::text AS date, created_at AS "createdAt", updated_at AS "updatedAt"
    FROM announcements
    WHERE organization_id = ${organizationId}::uuid
      ${status ? sql`AND status = ${status}` : sql``}
    ORDER BY date DESC
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organizationId,
    title: r.title,
    excerpt: r.excerpt ?? null,
    audience: r.audience ?? null,
    author: r.author ?? null,
    channel: r.channel,
    status: r.status,
    date: r.date,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function createAnnouncement(
  organizationId: string,
  input: AnnouncementInput,
): Promise<Announcement> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO announcements
      (organization_id, title, excerpt, audience, author, channel, status, date)
    VALUES
      (${organizationId}::uuid, ${input.title}, ${input.excerpt ?? null},
       ${input.audience ?? null}, ${input.author ?? null},
       ${input.channel ?? "In-app"},
       ${input.status ?? "DRAFT"}::announcement_status,
       ${input.date ?? null}::timestamptz)
    RETURNING id, organization_id AS "organizationId", title, excerpt,
              audience, author, channel, status, date::text AS date,
              created_at AS "createdAt", updated_at AS "updatedAt"
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    title: r.title,
    excerpt: r.excerpt ?? null,
    audience: r.audience ?? null,
    author: r.author ?? null,
    channel: r.channel,
    status: r.status,
    date: r.date,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

export async function publishAnnouncement(
  id: string,
  organizationId: string,
): Promise<Announcement | null> {
  const sql = getSql();
  const rows = (await sql`
    UPDATE announcements
    SET status = 'PUBLISHED', updated_at = now()
    WHERE id = ${id}::uuid AND organization_id = ${organizationId}::uuid
    RETURNING id, organization_id AS "organizationId", title, excerpt,
              audience, author, channel, status, date::text AS date,
              created_at AS "createdAt", updated_at AS "updatedAt"
  `) as any[];
  if (!rows.length) return null;
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    title: r.title,
    excerpt: r.excerpt ?? null,
    audience: r.audience ?? null,
    author: r.author ?? null,
    channel: r.channel,
    status: r.status,
    date: r.date,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

/* ---------- Parent contacts (for SMS/WhatsApp gateway targeting) ---------- */

export async function listParentContacts(
  organizationId: string,
): Promise<ParentContact[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT pc.id, pc.organization_id AS "organizationId", pc.student_id AS "studentId",
           s.admission_number || ' ' || COALESCE(s.first_name || ' ' || s.last_name, '')
             AS "studentName",
           pc.guardian_name AS "guardianName", pc.guardian_phone AS "guardianPhone",
           pc.guardian_email AS "guardianEmail", pc.language,
           pc.sms_opt_in AS "smsOptIn", pc.whatsapp_opt_in AS "whatsappOptIn",
           pc.created_at AS "createdAt", pc.updated_at AS "updatedAt"
    FROM parent_contacts pc
    LEFT JOIN students s ON s.id = pc.student_id
    WHERE pc.organization_id = ${organizationId}::uuid
    ORDER BY s.admission_number
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organizationId,
    studentId: r.studentId,
    studentName: r.studentName ?? null,
    guardianName: r.guardianName ?? null,
    guardianPhone: r.guardianPhone ?? null,
    guardianEmail: r.guardianEmail ?? null,
    language: r.language,
    smsOptIn: r.smsOptIn,
    whatsappOptIn: r.whatsappOptIn,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));
}

export async function upsertParentContact(
  organizationId: string,
  input: ParentContactInput,
): Promise<ParentContact> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO parent_contacts
      (organization_id, student_id, guardian_name, guardian_phone, guardian_email,
       language, sms_opt_in, whatsapp_opt_in)
    VALUES
      (${organizationId}::uuid, ${input.studentId}::uuid,
       ${input.guardianName ?? null}, ${input.guardianPhone ?? null},
       ${input.guardianEmail ?? null},
       ${input.language ?? "en"}, ${input.smsOptIn ?? false},
       ${input.whatsappOptIn ?? false})
    ON CONFLICT (student_id) DO UPDATE SET
      guardian_name = EXCLUDED.guardian_name,
      guardian_phone = EXCLUDED.guardian_phone,
      guardian_email = EXCLUDED.guardian_email,
      language = EXCLUDED.language,
      sms_opt_in = EXCLUDED.sms_opt_in,
      whatsapp_opt_in = EXCLUDED.whatsapp_opt_in,
      updated_at = now()
    RETURNING id, organization_id AS "organizationId", student_id AS "studentId",
              guardian_name AS "guardianName", guardian_phone AS "guardianPhone",
              guardian_email AS "guardianEmail", language,
              sms_opt_in AS "smsOptIn", whatsapp_opt_in AS "whatsappOptIn",
              created_at AS "createdAt", updated_at AS "updatedAt"
  `) as any[];
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organizationId,
    studentId: r.studentId,
    studentName: null,
    guardianName: r.guardianName ?? null,
    guardianPhone: r.guardianPhone ?? null,
    guardianEmail: r.guardianEmail ?? null,
    language: r.language,
    smsOptIn: r.smsOptIn,
    whatsappOptIn: r.whatsappOptIn,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}
