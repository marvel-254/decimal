/**
 * Get current authenticated user API route
 */
import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = verifySessionToken(req.cookies.get("decimal_session")?.value || "");

    if (!session) {
      const response = NextResponse.json({ error: "Not authenticated" }, { status: 401 });
      response.cookies.delete("decimal_session");
      return response;
    }

    return NextResponse.json({
      user: {
        id: session.userId,
        email: session.email,
        role: session.role,
        organizationId: session.organizationId,
        organizationName: session.organizationName || "Green Valley Academy",
      },
    });
  } catch (error) {
    console.error("GET /api/auth/me error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}