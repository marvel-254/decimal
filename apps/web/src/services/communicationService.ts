import { query } from "@/lib/db";

export interface Announcement {
  id: string;
  title: string;
  excerpt: string;
  audience: string;
  author: string;
  date: string;
  status: string;
  channel: string;
}

export async function getAnnouncements(orgId: string): Promise<Announcement[]> {
  const rows = await query<Announcement>`
    SELECT id,
           title,
           COALESCE(excerpt, '') AS excerpt,
           COALESCE(audience, '') AS audience,
           COALESCE(author, '') AS author,
           TO_CHAR(date, 'DD Mon YYYY') AS date,
           status::text AS status,
           channel
      FROM announcements
     WHERE organization_id = ${orgId}
     ORDER BY date DESC
  `;
  return rows;
}
