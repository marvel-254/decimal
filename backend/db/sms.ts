/**
 * SMS service backed by Neon Postgres.
 *
 * Tables: sms_messages, sms_webhook_events (see migration 008).
 *
 * Outbound sends go through the Twilio client (`lib/twilio`). When Twilio
 * credentials are absent the send is simulated and recorded as a sent message
 * so the app stays usable without real keys.
 *
 * Inbound webhook events are stored but not auto-processed here; callers
 * decide how to reconcile delivery status (e.g. mark sms_messages as
 * delivered/failed).
 */
import { getSql } from "./client";
import { twilio, type SmsSendRequest, type SmsSendResponse } from "../lib/twilio";

export interface SmsMessage {
  id: string;
  organizationId: string;
  toNumber: string;
  fromNumber: string | null;
  body: string;
  status: string;
  twilioSid: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface SmsWebhookEvent {
  id: string;
  organizationId: string | null;
  source: string;
  messageSid: string | null;
  eventType: string;
  payload: unknown;
  processedAt: string | null;
  createdAt: string | null;
}

export async function listSmsMessages(organizationId: string): Promise<SmsMessage[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, to_number, from_number, body, status,
           twilio_sid, error_code, error_message,
           created_at, updated_at
    FROM sms_messages
    WHERE organization_id = ${organizationId}::uuid
    ORDER BY created_at DESC
    LIMIT 500
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id,
    toNumber: r.to_number,
    fromNumber: r.from_number ?? null,
    body: r.body,
    status: r.status,
    twilioSid: r.twilio_sid ?? null,
    errorCode: r.error_code ?? null,
    errorMessage: r.error_message ?? null,
    createdAt: r.created_at ? String(r.created_at) : null,
    updatedAt: r.updated_at ? String(r.updated_at) : null,
  }));
}

export async function sendSms(
  organizationId: string,
  input: SmsSendRequest,
): Promise<{ message: SmsMessage; response: SmsSendResponse }> {
  const sql = getSql();

  const response = await twilio.send(input);

  const messageRows = (await sql`
    INSERT INTO sms_messages (
      organization_id, to_number, from_number, body, status,
      twilio_sid, error_code, error_message
    ) VALUES (
      ${organizationId}::uuid,
      ${input.to}::text,
      ${response.from}::text,
      ${input.body}::text,
      ${response.status}::sms_status,
      ${response.sid}::text,
      ${response.errorCode ?? null}::text,
      ${response.errorMessage ?? null}::text
    )
    RETURNING id, organization_id, to_number, from_number, body, status,
              twilio_sid, error_code, error_message, created_at, updated_at
  `) as any[];

  const message = messageRows[0];
  return {
    message: {
      id: message.id,
      organizationId: message.organization_id,
      toNumber: message.to_number,
      fromNumber: message.from_number ?? null,
      body: message.body,
      status: message.status,
      twilioSid: message.twilio_sid ?? null,
      errorCode: message.error_code ?? null,
      errorMessage: message.error_message ?? null,
      createdAt: message.created_at ? String(message.created_at) : null,
      updatedAt: message.updated_at ? String(message.updated_at) : null,
    },
    response,
  };
}

export async function recordWebhookEvent(
  input: {
    organizationId?: string | null;
    source?: string;
    messageSid?: string | null;
    eventType: string;
    payload: unknown;
  },
): Promise<SmsWebhookEvent | null> {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO sms_webhook_events (
      organization_id, source, message_sid, event_type, payload
    ) VALUES (
      ${input.organizationId ?? null}::uuid,
      ${input.source ?? "Twilio"}::text,
      ${input.messageSid ?? null}::text,
      ${input.eventType}::text,
      ${JSON.stringify(input.payload)}::jsonb
    )
    ON CONFLICT (source, event_type, message_sid) WHERE message_sid IS NOT NULL DO NOTHING
    RETURNING id, organization_id, source, message_sid, event_type, payload,
              processed_at, created_at
  `) as any[];

  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: r.id,
    organizationId: r.organization_id ?? null,
    source: r.source,
    messageSid: r.message_sid ?? null,
    eventType: r.event_type,
    payload: r.payload,
    processedAt: r.processed_at ? String(r.processed_at) : null,
    createdAt: String(r.created_at),
  };
}

export async function listWebhookEvents(
  organizationId: string | null,
): Promise<SmsWebhookEvent[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT id, organization_id, source, message_sid, event_type, payload,
           processed_at, created_at
    FROM sms_webhook_events
    WHERE organization_id IS NOT DISTINCT FROM ${organizationId ?? null}::uuid
    ORDER BY created_at DESC
    LIMIT 500
  `) as any[];
  return rows.map((r) => ({
    id: r.id,
    organizationId: r.organization_id ?? null,
    source: r.source,
    messageSid: r.message_sid ?? null,
    eventType: r.event_type,
    payload: r.payload,
    processedAt: r.processed_at ? String(r.processed_at) : null,
    createdAt: String(r.created_at),
  }));
}
