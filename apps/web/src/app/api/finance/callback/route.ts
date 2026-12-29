/**
 * M-Pesa Daraja STK callback webhook.
 *   POST /api/finance/callback  (called by Safaricom after the user responds)
 *
 * Note: Daraja callbacks are signed/troubleshootable but have no shared
 * secret here; in production validate the security credential / IP allowlist
 * and re-fetch details by CheckoutRequestID. This handler is idempotent by
 * payload and updates the invoice/payment status.
 */
import { NextRequest, NextResponse } from "next/server";
import { handleCallback } from "@/lib/finance";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const business = body?.Body?.stkCallback ?? body ?? {};
    const organizationId =
      req.nextUrl.searchParams.get("organizationId") ??
      (business?.orgId as string | null) ??
      "00000000-0000-4000-8000-000000000001";

    const result = await handleCallback(organizationId, {
      CheckoutRequestID: business?.CheckoutRequestID,
      ResultCode: business?.ResultCode,
      ResultDesc: business?.ResultDesc,
      Amount: business?.Amount,
      MpesaTransactionID: business?.TransactionID ?? business?.MpesaTransactionID,
      TransactionType: business?.TransactionType,
    });

    if (!result.updated) {
      return NextResponse.json({ resultCode: "0", resultDesc: "Received (no matching checkout)" }, { status: 200 });
    }
    return NextResponse.json(
      { resultCode: "0", resultDesc: result.status, invoiceId: result.invoiceId ?? null },
      { status: 200 },
    );
  } catch (error) {
    console.error("POST /api/finance/callback failed:", error);
    return NextResponse.json({ error: "Callback processing failed" }, { status: 500 });
  }
}
