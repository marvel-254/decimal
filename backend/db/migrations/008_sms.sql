-- Decimal migration 008: SMS Twilio integration
-- Outbound SMS log and inbound webhook events for Twilio. Idempotent.

CREATE TYPE sms_status AS ENUM ('queued', 'sending', 'sent', 'delivered', 'failed', 'undelivered');

CREATE TABLE IF NOT EXISTS sms_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  to_number text NOT NULL,
  from_number text,
  body text NOT NULL,
  status sms_status NOT NULL DEFAULT 'queued',
  twilio_sid text,
  error_code text,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sms_messages_org_idx ON sms_messages (organization_id);
CREATE INDEX IF NOT EXISTS sms_messages_org_status_idx ON sms_messages (organization_id, status);
CREATE INDEX IF NOT EXISTS sms_messages_twilio_sid_idx ON sms_messages (twilio_sid);

CREATE TABLE IF NOT EXISTS sms_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations (id) ON DELETE CASCADE,
  source text NOT NULL DEFAULT 'Twilio',
  message_sid text,
  event_type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sms_webhook_events_msg_idx ON sms_webhook_events (message_sid);
CREATE UNIQUE INDEX IF NOT EXISTS sms_webhook_events_unique
  ON sms_webhook_events (source, event_type, message_sid)
  WHERE message_sid IS NOT NULL;
