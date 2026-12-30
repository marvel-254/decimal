/**
 * Web-facing parent & stakeholder communication service backed by the shared
 * Neon Postgres module (@decimal/backend/db/communication).
 */
export {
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
} from "@decimal/backend/db/communication";
export { getSql } from "@decimal/backend/db/client";
