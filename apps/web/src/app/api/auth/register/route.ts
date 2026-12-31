/**
 * User registration API route
 * Creates a new user account and organization membership
 */
import { randomUUID } from "crypto";
import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/password";
import { createSessionToken } from "@/lib/session";
import { rateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let cached: { url: string; sql: ReturnType<typeof neon> } | null = null;

/** Lazily create the Neon HTTP client so builds without DATABASE_URL still succeed. */
function getDb(): ReturnType<typeof neon> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is not set");
  }
  if (!cached || cached.url !== databaseUrl) {
    cached = { url: databaseUrl, sql: neon(databaseUrl) };
  }
  return cached.sql;
}

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function uniqueViolationTarget(error: unknown): "email" | "slug" | "unknown" | null {
  if (typeof error !== "object" || error === null) return null;
  const err = error as { code?: string; constraint?: string; detail?: string; message?: string };
  if (err.code !== "23505") return null;
  const haystack = `${err.constraint ?? ""} ${err.detail ?? ""} ${err.message ?? ""}`.toLowerCase();
  if (haystack.includes("email")) return "email";
  if (haystack.includes("slug")) return "slug";
  return "unknown";
}

export async function POST(req: NextRequest) {
  // Rate limit abuse of the registration endpoint by IP + endpoint.
  const limited = rateLimit(req);
  if (limited) return limited;

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const schoolName = asTrimmedString(body.schoolName);
    const schoolSlug = asTrimmedString(body.schoolSlug);
    const principalName = asTrimmedString(body.principalName);
    const email = asTrimmedString(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    const county = asTrimmedString(body.county);
    const phone = asTrimmedString(body.phone);
    const schoolType = asTrimmedString(body.schoolType);
    const educationLevel = asTrimmedString(body.educationLevel);
    const schoolPhone = asTrimmedString(body.schoolPhone);
    const schoolEmail = asTrimmedString(body.schoolEmail);
    const notes = asTrimmedString(body.notes);

    // Validate input
    if (!schoolName || !schoolSlug || !principalName || !email || !password) {
      return NextResponse.json({
        error: "All required fields must be provided"
      }, { status: 400 });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }

    // Validate password strength
    if (password.length < 8) {
      return NextResponse.json({
        error: "Password must be at least 8 characters"
      }, { status: 400 });
    }

    // Slug validation (URL-friendly)
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!slugRegex.test(schoolSlug)) {
      return NextResponse.json({
        error: "School slug must be lowercase letters, numbers, and hyphens only"
      }, { status: 400 });
    }

    const normalizedSlug = schoolSlug.toLowerCase();
    const normalizedEmail = email.toLowerCase();

    const db = getDb();

    // Fail fast with friendly errors before attempting writes. The unique
    // constraints inside the transaction remain the source of truth for races.
    const conflicts = (await db`
      SELECT
        EXISTS(SELECT 1 FROM organizations WHERE slug = ${normalizedSlug}) AS slug_taken,
        EXISTS(SELECT 1 FROM users WHERE lower(email) = ${normalizedEmail}) AS email_taken
    `) as Array<{ slug_taken?: boolean; email_taken?: boolean }>;
    const conflictRow = conflicts[0];
    if (conflictRow?.slug_taken) {
      return NextResponse.json({
        error: "This school name is already taken"
      }, { status: 409 });
    }
    if (conflictRow?.email_taken) {
      return NextResponse.json({
        error: "An account with this email already exists"
      }, { status: 409 });
    }

    const organizationId = randomUUID();
    const userId = randomUUID();
    const passwordHash = hashPassword(password);
    const [firstName, ...lastNameParts] = principalName.split(/\s+/);
    const lastName = lastNameParts.join(" ") || firstName;

    // Registration metadata stored in the existing settings table so contact
    // details captured by the multi-step form are not silently discarded.
    const registrationSettings = {
      schoolType: schoolType || undefined,
      county: county || undefined,
      educationLevel: educationLevel || undefined,
      schoolPhone: schoolPhone || undefined,
      schoolEmail: schoolEmail || undefined,
      principalPhone: phone || undefined,
      notes: notes || undefined,
    };

    // Create organization, principal user, membership, staff record and
    // settings atomically so a failed step never leaves a half-registered org.
    const results = await db.transaction([
      db`
        INSERT INTO organizations (id, name, slug, status)
        VALUES (${organizationId}, ${schoolName}, ${normalizedSlug}, 'active')
        RETURNING id, name, slug
      `,
      db`
        INSERT INTO users (id, name, email, password_hash, status)
        VALUES (${userId}, ${principalName}, ${normalizedEmail}, ${passwordHash}, 'active')
        RETURNING id, name, email
      `,
      db`
        INSERT INTO memberships (organization_id, user_id, role, status)
        VALUES (${organizationId}, ${userId}, 'principal', 'active')
      `,
      db`
        INSERT INTO staff (
          organization_id,
          user_id,
          first_name,
          last_name,
          role,
          status,
          email,
          phone
        )
        VALUES (
          ${organizationId},
          ${userId},
          ${firstName},
          ${lastName},
          'principal',
          'active',
          ${normalizedEmail},
          ${phone || null}
        )
      `,
      db`
        INSERT INTO organization_settings (organization_id, config)
        VALUES (${organizationId}, ${JSON.stringify(registrationSettings)}::jsonb)
      `,
    ]) as unknown as Array<Array<Record<string, any>>>;

    const organization = results[0][0];
    const user = results[1][0];

    // Create signed session
    const sessionPayload = {
      userId: user.id,
      email: user.email,
      role: 'principal',
      organizationId: organization.id,
      organizationName: organization.name,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
    };
    const sessionToken = createSessionToken(sessionPayload);

    const response = NextResponse.json({
      organization: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
      },
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: 'principal',
        organizationId: organization.id,
        organizationName: organization.name,
      },
      message: "Account created successfully",
    });

    response.cookies.set({
      name: "decimal_session",
      value: sessionToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    const target = uniqueViolationTarget(error);
    if (target === "email") {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }
    if (target === "slug" || target === "unknown") {
      return NextResponse.json({ error: "This school name is already taken" }, { status: 409 });
    }
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
