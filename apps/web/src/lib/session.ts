/**
 * Session helpers shared by API routes.
 */
import { NextRequest } from "next/server";

export interface SessionPayload {
  userId: string;
  email: string;
  role: string;
  organizationId: string;
  organizationName?: string;
  exp: number;
}

/**
 * Parse the decimal_session cookie into a payload, or null if invalid/expired.
 */
export function getSession(req: NextRequest): SessionPayload | null {
  const cookie = req.cookies.get("decimal_session");
  if (!cookie?.value) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(cookie.value, "base64url").toString()
    ) as SessionPayload;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Default demo organization id (used when no session is present and the
 * request is running outside authenticated flows, e.g. local seeded data).
 */
export const DEMO_ORG_ID = "00000000-0000-4000-8000-000000000001";