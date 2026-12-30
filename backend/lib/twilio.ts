/**
 * Twilio SMS client for the Decimal SMS module.
 *
 * Sends outbound SMS via the Twilio REST API (Messages resource). All
 * credentials come from environment variables:
 *
 *   TWILIO_ACCOUNT_SID
 *   TWILIO_AUTH_TOKEN
 *   TWILIO_FROM_NUMBER   (default sender phone number)
 *   TWILIO_BASE_URL      (optional override, default https://api.twilio.com)
 *
 * When TWILIO_ACCOUNT_SID is absent the client runs in "simulation" mode and
 * records a synthetic message so the app stays usable without real keys.
 */
export interface SmsSendRequest {
  /** Recipient phone in E.164 format, e.g. "+254712345678". */
  to: string;
  /** Message body (max 1600 chars for concatenation). */
  body: string;
  /** Sender phone in E.164 format. Defaults to TWILIO_FROM_NUMBER. */
  from?: string;
}

export interface SmsSendResponse {
  sid: string;
  status: string;
  to: string;
  from: string;
  body: string;
  simulated: boolean;
  errorCode?: string | null;
  errorMessage?: string | null;
}

function env(name: string): string | undefined {
  return process.env[name];
}

function assertEnv(name: string): string {
  const v = env(name);
  if (!v) throw new Error(`Missing required Twilio env var: ${name}`);
  return v;
}

const DEFAULT_BASE = "https://api.twilio.com";

export class TwilioClient {
  private accountSid?: string;
  private authToken?: string;
  private fromNumber?: string;
  private baseUrl: string;

  constructor() {
    this.accountSid = env("TWILIO_ACCOUNT_SID");
    this.authToken = env("TWILIO_AUTH_TOKEN");
    this.fromNumber = env("TWILIO_FROM_NUMBER");
    this.baseUrl = env("TWILIO_BASE_URL") ?? DEFAULT_BASE;
  }

  /** True when real Twilio credentials are configured. */
  get configured(): boolean {
    return Boolean(this.accountSid && this.authToken && this.fromNumber);
  }

  private authHeader(): string {
    const key = assertEnv("TWILIO_ACCOUNT_SID");
    const secret = assertEnv("TWILIO_AUTH_TOKEN");
    return `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`;
  }

  /**
   * Send an SMS. In simulation mode returns a synthetic "sent" response under a
   * generated message sid so the app stays usable without real keys.
   */
  async send(req: SmsSendRequest): Promise<SmsSendResponse> {
    const from = req.from ?? this.fromNumber ?? "";
    const sid = `SM${Date.now().toString(36).toUpperCase()}`;

    if (!this.configured) {
      return {
        sid,
        status: "sent",
        to: req.to,
        from,
        body: req.body,
        simulated: true,
      };
    }

    const res = await fetch(`${this.baseUrl}/2010-04-01/Accounts/${this.accountSid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: this.authHeader(),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        To: req.to,
        From: from,
        Body: req.body,
      }),
    });
    const body = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      return {
        sid: String(body.sid ?? sid),
        status: "failed",
        to: req.to,
        from,
        body: req.body,
        simulated: false,
        errorCode: body.error_code ? String(body.error_code) : null,
        errorMessage: body.message ? String(body.message) : null,
      };
    }
    return {
      sid: String(body.sid ?? sid),
      status: String(body.status ?? "sent"),
      to: String(body.to ?? req.to),
      from: String(body.from ?? from),
      body: String(body.body ?? req.body),
      simulated: false,
    };
  }
}

/** Shared singleton for route handlers. */
export const twilio = new TwilioClient();
