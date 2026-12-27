/**
 * Decimal web Convex client.
 *
 * Connects the Next.js web app to the shared Decimal Convex backend whose
 * schema lives at backend/convex/schema.ts. The Convex deployment URL is
 * configured via NEXT_PUBLIC_CONVEX_URL at runtime.
 */
import { ConvexReactClient } from "convex/react";

export const convexUrl =
  process.env.NEXT_PUBLIC_CONVEX_URL ||
  "https://decimal-web.convex.cloud";

export const convex = new ConvexReactClient(convexUrl);
