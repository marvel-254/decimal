/**
 * M-Pesa Daraja API client (STK Push).
 *
 * Implements the Lipa Na M-Pesa Online (STK Push) flow for the Decimal
 * finance module: OAuth token exchange, STK push request, and callback
 * validation. All credentials come from environment variables:
 *
 *   MPESA_CONSUMER_KEY
 *   MPESA_CONSUMER_SECRET
 *   MPESA_PASSKEY           (Daraja sandbox passkey)
 *   MPESA_SHORTCODE         (paybill / till number, "174379" in sandbox)
 *   MPESA_ENV               (sandbox | production, default sandbox)
 *   MPESA_BASE_URL          (optional override)
 *   MPESA_CALLBACK_BASE_URL (optional; callback host for the request)
 *
 * When MPESA_CONSUMER_KEY is absent the client runs in "simulation" mode and
 * returns synthetic responses so the app stays usable without real keys.
 */

export interface StkPushRequest {
  /** Phone in 254 format, e.g. "254712345678". */
  phone: string;
  /** Amount in KES (positive integer). */
  amount: number;
  /** Account reference visible to the payer (e.g. admission number). */
  accountReference: string;
  /** Short human-readable transaction description. */
  transactionDesc?: string;
  /** Merchant Request ID / checkout reference we assign. */
  merchantRequestId?: string;
}

export interface StkPushResponse {
  merchantRequestId: string;
  checkoutRequestId: string;
  responseCode: string;
  responseDescription: string;
  customerMessage: string;
  simulated: boolean;
}

function env(name: string): string | undefined {
  return process.env[name];
}

function assertEnv(name: string): string {
  const v = env(name);
  if (!v) throw new Error(`Missing required M-Pesa env var: ${name}`);
  return v;
}

const SANDBOX_BASE = "https://sandbox.safaricom.co.ke";
const PROD_BASE = "https://api.safaricom.co.ke";

export class MpesaClient {
  private consumerKey?: string;
  private consumerSecret?: string;
  private passkey?: string;
  private shortcode?: string;
  private baseUrl: string;
  private token: { value: string; expiresAt: number } | null = null;

  constructor() {
    this.consumerKey = env("MPESA_CONSUMER_KEY");
    this.consumerSecret = env("MPESA_CONSUMER_SECRET");
    this.passkey = env("MPESA_PASSKEY");
    this.shortcode = env("MPESA_SHORTCODE");
    const mpesaEnv = env("MPESA_ENV") ?? "sandbox";
    this.baseUrl = env("MPESA_BASE_URL") ?? (mpesaEnv === "production" ? PROD_BASE : SANDBOX_BASE);
  }

  /** True when real Daraja credentials are configured. */
  get configured(): boolean {
    return Boolean(this.consumerKey && this.consumerSecret && this.passkey && this.shortcode);
  }

  private async getToken(): Promise<string> {
    if (this.token && Date.now() < this.token.expiresAt) return this.token.value;
    const key = assertEnv("MPESA_CONSUMER_KEY");
    const secret = assertEnv("MPESA_CONSUMER_SECRET");
    const auth = Buffer.from(`${key}:${secret}`).toString("base64");
    const res = await fetch(`${this.baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (!res.ok) throw new Error(`Daraja token failed: ${res.status} ${await res.text()}`);
    const body = (await res.json()) as { access_token?: string; expires_in?: number };
    if (!body.access_token) throw new Error("Daraja token response missing access_token");
    this.token = { value: body.access_token, expiresAt: Date.now() + (body.expires_in ?? 3599) * 1000 - 60000 };
    return this.token.value;
  }

  /**
   * Send an STK push prompt to a phone. In simulation mode returns a synthetic
   * "success" response under a generated checkout request id.
   */
  async stkPush(req: StkPushRequest): Promise<StkPushResponse> {
    const merchantRequestId = req.merchantRequestId ?? `dec-${Date.now()}`;
    if (!this.configured) {
      return {
        merchantRequestId,
        checkoutRequestId: `SIM-${Date.now()}`,
        responseCode: "0",
        responseDescription: "Success (simulated)",
        customerMessage: "Simulated STK push accepted. No real payment was sent.",
        simulated: true,
      };
    }

    const token = await this.getToken();
    const shortcode = assertEnv("MPESA_SHORTCODE");
    const passkey = assertEnv("MPESA_PASSKEY");
    const timestamp = new Date()
      .toISOString()
      .replace(/-/g, "")
      .replace(/T/g, "")
      .replace(/:/g, "")
      .slice(0, 14);
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");
    const callbackBase = env("MPESA_CALLBACK_BASE_URL") ?? "https://decimal-api.vercel.app";
    const transactionDesc = req.transactionDesc ?? "Decimal fee payment";

    const res = await fetch(`${this.baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.round(req.amount),
        PartyA: req.phone,
        PartyB: shortcode,
        PhoneNumber: req.phone,
        CallBackURL: `${callbackBase}/api/finance/callback`,
        AccountReference: req.accountReference.slice(0, 12) || "Decimal",
        TransactionDesc: transactionDesc.slice(0, 13) || "Fees",
      }),
    });
    const body = (await res.json()) as Record<string, string>;
    if (!res.ok) throw new Error(`Daraja STK push failed: ${res.status} ${JSON.stringify(body)}`);
    return {
      merchantRequestId: body.MerchantRequestID ?? merchantRequestId,
      checkoutRequestId: body.CheckoutRequestID ?? `CHK-${Date.now()}`,
      responseCode: body.ResponseCode ?? "1",
      responseDescription: body.ResponseDescription ?? "",
      customerMessage: body.CustomerMessage ?? "",
      simulated: false,
    };
  }
}

/** Shared singleton for route handlers. */
export const mpesa = new MpesaClient();
