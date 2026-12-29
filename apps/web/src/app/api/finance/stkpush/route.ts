/**
 * Finance API — M-Pesa STK push.
 *   POST : { studentId, amount, description, phone, feeStructureId?, reference?, dueDate? }
 * Sends a Daraja STK prompt (or simulates when no credentials are configured),
 * creates the invoice + pending payment transaction, and returns the result.
 */
import { NextRequest, NextResponse } from "next/server";
import { requestPayment } from "@/lib/finance";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const organizationId =
      req.nextUrl.searchParams.get("organizationId") ??
      "00000000-0000-4000-8000-000000000001";

    const { studentId, studentName, amount, description, phone, feeStructureId, reference, dueDate, notes } = body ?? {};

    if (!studentId || typeof amount !== "number" || amount <= 0 || !phone) {
      return NextResponse.json(
        { error: "studentId, amount > 0, and phone are required" },
        { status: 400 },
      );
    }

    const invoice = await requestPayment(organizationId, {
      studentId,
      studentName,
      feeStructureId,
      amount,
      description: description ?? "Term fee",
      phone,
      reference,
      dueDate,
      notes,
    });

    return NextResponse.json(
      {
        invoice: {
          id: invoice.id,
          status: invoice.status,
          amount: invoice.amount,
          reference: invoice.reference,
        },
        stk: invoice.stk,
        simulated: invoice.stk?.simulated ?? false,
      },
      { status: 202 },
    );
  } catch (error) {
    console.error("POST /api/finance/stkpush failed:", error);
    return NextResponse.json({ error: "Failed to send STK push" }, { status: 500 });
  }
}
