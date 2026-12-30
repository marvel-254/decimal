/**
 * SMS API routes
 *   GET  : List outbound SMS messages for the organization
 *   POST : Send an outbound SMS via Twilio (simulated when no credentials)
 *   PATCH: Record an inbound Twilio webhook event
 */
import { NextRequest, NextResponse } from "next/server";
import { listSmsMessages, sendSms, recordWebhookEvent } from "@/services/smsService";
import { getSession, DEMO_ORG_ID } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function orgIdFrom(req: NextRequest): string {
  return getSession(req)?.organizationId || DEMO_ORG_ID;
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const messages = await listSmsMessages(organizationId);
    return NextResponse.json({ messages });
  } catch (error) {
    console.error("GET /api/sms failed:", error);
    return NextResponse.json({ error: "Failed to list SMS messages" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { to, body: messageBody, from } = body ?? {};

    if (!to || typeof messageBody !== "string" || messageBody.length === 0) {
      return NextResponse.json(
        { error: "to and body are required" },
        { status: 400 },
      );
    }

    const result = await sendSms(organizationId, { to, body: messageBody, from });

    return NextResponse.json(
      {
        message: result.message,
        response: result.response,
        simulated: result.response.simulated,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/sms failed:", error);
    return NextResponse.json({ error: "Failed to send SMS" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const organizationId = orgIdFrom(req);
    const body = await req.json();
    const { source, messageSid, eventType, payload } = body ?? {};

    if (!eventType) {
      return NextResponse.json({ error: "eventType is required" }, { status: 400 });
    }

    const event = await recordWebhookEvent({
      organizationId,
      source: source ?? "Twilio",
      messageSid: messageSid ?? null,
      eventType,
      payload: payload ?? {},
    });

    return NextResponse.json({ event, recorded: event !== null });
  } catch (error) {
    console.error("PATCH /api/sms failed:", error);
    return NextResponse.json({ error: "Failed to record webhook event" }, { status: 500 });
  }
}
