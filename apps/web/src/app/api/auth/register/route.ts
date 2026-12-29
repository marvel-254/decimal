/**
 * User registration API route
 * Creates a new user account and organization membership
 */
import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/password";
import { createSessionToken } from "@/lib/session";
import { rateLimit } from "@/lib/rateLimit";

const databaseUrl = process.env.DATABASE_URL;
const db = neon(databaseUrl!);

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // Rate limit abuse of the registration endpoint by IP + endpoint.
  const limited = rateLimit(req);
  if (limited) return limited;

  try {
    const body = await req.json();
    const { 
      schoolName, 
      schoolSlug,
      principalName,
      email, 
      password,
      county,
      phone 
    } = body;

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

    // Check if organization slug already exists
    const existingSlugs = await db`
      SELECT id FROM organizations WHERE slug = ${schoolSlug.toLowerCase()}
    `;

    if (existingSlugs.length > 0) {
      return NextResponse.json({ 
        error: "This school name is already taken" 
      }, { status: 409 });
    }

    // Create organization
    const orgResult = await db`
      INSERT INTO organizations (name, slug, status)
      VALUES (${schoolName}, ${schoolSlug.toLowerCase()}, 'active')
      RETURNING id, name, slug
    `;

    const organization = orgResult[0] as any;

    // Create principal user
    const passwordHash = hashPassword(password);
    const userResult = await db`
      INSERT INTO users (name, email, password_hash, status)
      VALUES (${principalName}, ${email.toLowerCase()}, ${passwordHash}, 'active')
      RETURNING id, name, email
    `;

    const user = userResult[0] as any;

    // Create membership
    await db`
      INSERT INTO memberships (organization_id, user_id, role, status)
      VALUES (${organization.id}, ${user.id}, 'principal', 'active')
    `;

    // Create staff record for principal
    const [firstName, ...lastNameParts] = principalName.split(' ');
    await db`
      INSERT INTO staff (
        organization_id, 
        user_id, 
        first_name, 
        last_name, 
        role, 
        status
      )
      VALUES (
        ${organization.id},
        ${user.id},
        ${firstName},
        ${lastNameParts.join(' ') || firstName},
        'principal',
        'active'
      )
    `;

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
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}