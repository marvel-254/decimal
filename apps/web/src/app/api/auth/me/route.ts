/**
 * Get current authenticated user API route
 */
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("decimal_session");

    if (!sessionCookie?.value) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    try {
      const sessionPayload = JSON.parse(
        Buffer.from(sessionCookie.value, "base64url").toString()
      );

      // Check expiration
      if (Date.now() > sessionPayload.exp) {
        const response = NextResponse.json({ error: "Session expired" }, { status: 401 });
        response.cookies.delete("decimal_session");
        return response;
      }

      return NextResponse.json({
        user: {
          id: sessionPayload.userId,
          email: sessionPayload.email,
          role: sessionPayload.role,
          organizationId: sessionPayload.organizationId,
          organizationName: sessionPayload.organizationName || "Green Valley Academy",
        },
      });
    } catch {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }
  } catch (error) {
    console.error("GET /api/auth/me error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}