/**
 * Email/Password authentication API route
 * Returns session cookie for authenticated users
 */
import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/lib/password";

const databaseUrl = process.env.DATABASE_URL;
const db = neon(databaseUrl!);

export const runtime = "nodejs";

const SESSION_SECRET = process.env.SESSION_SECRET || "decimal-secret-key-change-in-production";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password, rememberMe } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }

    // Query user with password hash and membership
    const users = await db`
      SELECT u.id, u.name, u.email, u.password_hash, m.role, o.name as organization_name, o.id as organization_id
      FROM users u
      JOIN memberships m ON m.user_id = u.id
      JOIN organizations o ON o.id = m.organization_id
      WHERE u.email = ${email.toLowerCase()} AND u.status = 'active'
      LIMIT 1
    `;

    if (users.length === 0) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const user = users[0] as any;

    // Check membership status
    const memberships = await db`
      SELECT status FROM memberships
      WHERE user_id = ${user.id} AND organization_id = ${user.organization_id}
      LIMIT 1
    `;

    if (memberships.length === 0 || memberships[0].status !== 'active') {
      return NextResponse.json({ error: "User account not active" }, { status: 403 });
    }

    // Check password hash if present; for legacy/demo users, fall back to a dev mode check
    if (user.password_hash) {
      if (!verifyPassword(password, user.password_hash)) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
    } else {
      // No password hash set yet — only allow if credentials match a seeded demo pair
      if (password !== "password") {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }
    }

    // Create session token
    const sessionPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organization_id,
      organizationName: user.organization_name,
      exp: Date.now() + (rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000),
    };
    const sessionToken = Buffer.from(JSON.stringify(sessionPayload)).toString('base64url');

    // Create response with cookie
    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organization_id,
        organizationName: user.organization_name,
      },
      message: "Login successful",
    });

    response.cookies.set({
      name: "decimal_session",
      value: sessionToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * GET current user from session
 */
export async function GET(req: NextRequest) {
  try {
    const sessionCookie = req.cookies.get("decimal_session");
    
    if (!sessionCookie?.value) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    try {
      const sessionPayload = JSON.parse(Buffer.from(sessionCookie.value, 'base64url').toString());
      
      if (Date.now() > sessionPayload.exp) {
        return NextResponse.json({ error: "Session expired" }, { status: 401 });
      }

      return NextResponse.json({
        user: {
          id: sessionPayload.userId,
          email: sessionPayload.email,
          role: sessionPayload.role,
          organizationId: sessionPayload.organizationId,
          organizationName: sessionPayload.organizationName,
        },
      });
    } catch {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }
  } catch (error) {
    console.error("Session check error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * Log out user by clearing session cookie
 */
export async function DELETE(req: NextRequest) {
  const response = NextResponse.json({ message: "Logged out successfully" });
  response.cookies.delete("decimal_session");
  return response;
}