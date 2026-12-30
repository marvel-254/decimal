/**
 * SMS service layer for the web app.
 *
 * Re-exports the shared backend SMS service from `@decimal/backend/db/sms`
 * so API route handlers stay thin and delegate business logic there.
 */
export {
  listSmsMessages,
  sendSms,
  recordWebhookEvent,
  listWebhookEvents,
} from "@decimal/backend/db/sms";

export type { SmsMessage, SmsWebhookEvent } from "@decimal/backend/db/sms";
