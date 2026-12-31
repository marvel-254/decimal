/**
 * Middleware for authentication and authorization
 * Protects routes and injects user context
 */
import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/session";

export const runtime = "nodejs";

// Routes that don't require authentication
const publicRoutes = [
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/how-it-works",
  "/docs",
  "/login",
  "/register",
  "/api/auth/login",
  "/api/auth/register",
];

function isPublicRoute(pathname: string): boolean {
  if (pathname === "/") return true; // Landing page
  // Static assets served from /public (logos, fonts, manifest, etc.).
  if (/\.(?:png|jpe?g|gif|svg|ico|webp|css|js|map|woff2?|ttf|otf|txt|xml|json|webmanifest)$/i.test(pathname)) {
    return true;
  }
  return publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

// Role-based route access
const roleRoutes: Record<string, string[]> = {
  super_admin: ["/super-admin"],
  principal: ["/dashboard", "/staff", "/students", "/academics", "/finance", "/attendance", "/reports", "/settings", "/timetable"],
  teacher: ["/teacher"],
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
  if (isPublicRoute(pathname)) {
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
    // Parse and verify (HMAC + expiry) the session cookie
    const sessionPayload = verifySessionToken(sessionCookie.value);

    if (!sessionPayload) {
      if (isApiRoute) {
        return NextResponse.json({ error: "Session expired or invalid" }, { status: 401 });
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
  } catch {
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