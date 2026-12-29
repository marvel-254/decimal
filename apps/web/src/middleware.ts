/**
 * Middleware for authentication and authorization
 * Protects routes and injects user context
 */
import { NextRequest, NextResponse } from "next/server";

// Routes that don't require authentication
const publicRoutes = [
  "/login",
  "/register",
  "/api/auth/login",
  "/api/auth/register",
  "/", // Landing page
];

// Role-based route access
const roleRoutes: Record<string, string[]> = {
  super_admin: ["/super-admin"],
  principal: ["/dashboard", "/staff", "/students", "/academics", "/finance", "/attendance", "/reports", "/settings", "/timetable"],
  teacher: ["/teacher", "/student"],
  parent: ["/parent"],
  timetable_manager: ["/timetable"],
  finance: ["/finance"],
  admissions_officer: ["/admissions"],
  secretary: ["/dashboard", "/reports"],
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApiRoute = pathname.startsWith("/api");

  // Allow public routes
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Check for session cookie
  const sessionCookie = req.cookies.get("decimal_session");

  if (!sessionCookie?.value) {
    if (isApiRoute) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    // Redirect to login for protected routes
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  try {
    // Parse session
    const sessionPayload = JSON.parse(
      Buffer.from(sessionCookie.value, "base64url").toString()
    ) as {
      userId: string;
      email: string;
      role: string;
      organizationId: string;
      exp: number;
    };

    // Check expiration
    if (Date.now() > sessionPayload.exp) {
      if (isApiRoute) {
        return NextResponse.json({ error: "Session expired" }, { status: 401 });
      }
      const url = new URL("/login", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    // Check role-based access
    const allowedRoutes = roleRoutes[sessionPayload.role] || [];
    const hasAccess = allowedRoutes.some(route => 
      pathname.startsWith(route) || pathname === route
    );

    if (!hasAccess && !isApiRoute) {
      // Redirect to dashboard if trying to access unauthorized route
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Add user info to headers for downstream use
    const response = NextResponse.next();
    response.headers.set("x-user-id", sessionPayload.userId);
    response.headers.set("x-user-role", sessionPayload.role);
    response.headers.set("x-organization-id", sessionPayload.organizationId);
    
    return response;
  } catch (error) {
    // Invalid session
    if (isApiRoute) {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
}

export const config = {
  // Only protect pages, not API routes (API routes validate org/session themselves)
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api|login|register).*)",
  ],
};