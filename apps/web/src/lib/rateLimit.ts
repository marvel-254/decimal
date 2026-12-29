/**
 * Simple in-memory sliding-window rate limiter for auth endpoints.
 *
 * Keyed by client IP + endpoint, with periodic cleanup of expired buckets.
 * This guards against brute-force and credential-stuffing attacks where a
 * shared datastore is not available.
 *
 * NOTE: state is per-process, so on multi-instance/serverless deployments it
 * should be backed by a shared store (e.g. Upstash Redis) to be fully
 * effective. See docs/auth and security.md.
 */
import { NextRequest, NextResponse } from "next/server";

interface Bucket {
  timestamps: number[];
}

const WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const MAX_REQUESTS = 10; // max attempts per window
const BUCKET_TTL = WINDOW_MS + 60 * 1000; // keep buckets a bit past the window

const buckets = new Map<string, Bucket>();

/** Best-effort client identifier from the forwarded headers, falling back to "unknown". */
function clientKey(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
  return ip;
}

/**
 * Rate limit a request. Returns a 429 NextResponse when the client has
 * exceeded MAX_REQUESTS within the window, otherwise null.
 */
export function rateLimit(req: NextRequest): NextResponse | null {
  const now = Date.now();
  const key = `${clientKey(req)}:${new URL(req.url).pathname}`;

  const bucket = buckets.get(key) ?? { timestamps: [] };
  // Drop timestamps outside the sliding window.
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < WINDOW_MS);
  bucket.timestamps.push(now);
  buckets.set(key, bucket);

  // Opportunistically prune stale buckets to bound memory.
  if (buckets.size > 1000) {
    for (const [k, b] of buckets) {
      const latest = b.timestamps[b.timestamps.length - 1];
      if (!latest || now - latest > BUCKET_TTL) buckets.delete(k);
    }
  }

  if (bucket.timestamps.length > MAX_REQUESTS) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil(WINDOW_MS / 1000)),
        },
      },
    );
  }

  return null;
}
