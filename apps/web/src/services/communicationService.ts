/**
 * Parent & stakeholder communication service layer.
 *
 * Wraps the shared Neon Postgres communication module
 * (@decimal/backend/db/communication, re-exported via @/lib/communication)
 * for use by Next.js route handlers.
 *
 * Covers: announcements (parent portal + school notifications) and
 * parent/guardian contact records for SMS/WhatsApp gateway targeting.
 */
import {
  listAnnouncements,
  createAnnouncement,
  publishAnnouncement,
  listParentContacts,
  upsertParentContact,
  type Announcement,
  type AnnouncementInput,
  type AnnouncementStatus,
  type AnnouncementChannel,
  type ParentContact,
  type ParentContactInput,
} from "@/lib/communication";

export type {
  Announcement,
  AnnouncementInput,
  AnnouncementStatus,
  AnnouncementChannel,
  ParentContact,
  ParentContactInput,
};

/* ---------- Announcements ---------- */

export async function getAnnouncements(
  orgId: string,
  status?: AnnouncementStatus,
): Promise<Announcement[]> {
  return listAnnouncements(orgId, status);
}

export async function addAnnouncement(
  orgId: string,
  input: AnnouncementInput,
): Promise<Announcement> {
  return createAnnouncement(orgId, input);
}

export async function setAnnouncementPublished(
  id: string,
  orgId: string,
): Promise<Announcement | null> {
  return publishAnnouncement(id, orgId);
}

/* ---------- Parent contacts ---------- */

export async function getParentContacts(orgId: string): Promise<ParentContact[]> {
  return listParentContacts(orgId);
}

export async function setParentContact(
  orgId: string,
  input: ParentContactInput,
): Promise<ParentContact> {
  return upsertParentContact(orgId, input);
}
