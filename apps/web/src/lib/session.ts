/**
 * Session helpers shared by API routes.
 *
 * Sessions are HMAC-SHA256 signed with SESSION_SECRET to prevent forgery.
 * Token format: `<base64url(payload)>.<base64url(hmac)>`
 */
import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest } from "next/server";

export interface SessionPayload {
  userId: string;
  email: string;
  role: string;
  organizationId: string;
  organizationName?: string;
  exp: number;
}

const SESSION_SECRET =
  process.env.SESSION_SECRET || "decimal-secret-key-change-in-production";

/** Sign the base64url-encoded body with SESSION_SECRET. */
function signBody(body: string): string {
  return createHmac("sha256", SESSION_SECRET).update(body).digest("base64url");
}

/**
 * Encode a session payload into an HMAC-signed token.
 */
export function createSessionToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${signBody(body)}`;
}

/**
 * Parse and verify an HMAC-signed session token.
 * Returns the payload, or null if the token is malformed, forged, or expired.
 */
export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const dot = token.lastIndexOf(".");
    if (dot <= 0) return null;
    const body = token.slice(0, dot);
    const sig = token.slice(dot + 1);

    const expected = signBody(body);
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString()
    ) as SessionPayload;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Read the decimal_session cookie and return its verified payload,
 * or null if the cookie is absent, forged, or expired.
 */
export function getSession(req: NextRequest): SessionPayload | null {
  const cookie = req.cookies.get("decimal_session");
  if (!cookie?.value) return null;
  return verifySessionToken(cookie.value);
}

/**
 * Default demo organization id (used when no session is present and the
 * request is running outside authenticated flows, e.g. local seeded data).
 */
export const DEMO_ORG_ID = "00000000-0000-4000-8000-000000000001";