import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const invoiceEventSchema = z.object({
  id: z.string().min(1),
  external_id: z.string().min(1),
  status: z.string(),
  amount: z.number().positive(),
  currency: z.string().optional(),
}).passthrough();

function isValidCallbackToken(received: string | null, expected: string | undefined) {
  if (!received || !expected) return false;
  const actualBytes = Buffer.from(received);
  const expectedBytes = Buffer.from(expected);
  return actualBytes.length === expectedBytes.length && timingSafeEqual(actualBytes, expectedBytes);
}

export async function POST(request: Request) {
  if (!isValidCallbackToken(request.headers.get("x-callback-token"), process.env.XENDIT_WEBHOOK_TOKEN)) {
    return NextResponse.json({ message: "Unauthorized webhook." }, { status: 401 });
  }

  const parsed = invoiceEventSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid invoice event." }, { status: 400 });
  }
  const invoice = parsed.data;
  if (invoice.status !== "PAID" && invoice.status !== "EXPIRED") {
    return NextResponse.json({ received: true });
  }
  if (invoice.currency && invoice.currency !== "PHP") {
    return NextResponse.json({ message: "Unexpected invoice currency." }, { status: 400 });
  }

  let admin;
  try {
    admin = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: payment, error: paymentError } = await admin
    .from("xendit_document_payments")
    .select("id, request_id, invoice_id, amount, status")
    .eq("invoice_id", invoice.id)
    .maybeSingle();
  if (paymentError) {
    console.error("Could not load a Xendit invoice record.", paymentError);
    return NextResponse.json({ message: "Payment could not be verified." }, { status: 503 });
  }
  if (!payment || Number(payment.amount) !== invoice.amount) {
    return NextResponse.json({ message: "Invoice does not match a pending request." }, { status: 404 });
  }
  if (payment.status === "paid") {
    return NextResponse.json({ received: true });
  }
  const { data: documentRequest, error: requestError } = await admin
    .from("document_requests")
    .select("id, reference_no, fee_amount")
    .eq("id", payment.request_id)
    .maybeSingle();
  if (
    requestError ||
    !documentRequest ||
    documentRequest.reference_no !== invoice.external_id ||
    Number(documentRequest.fee_amount) !== invoice.amount
  ) {
    console.error("Xendit invoice did not match its document request.", requestError);
    return NextResponse.json({ message: "Payment could not be matched to a request." }, { status: 503 });
  }

  const paid = invoice.status === "PAID";
  const timestamp = new Date().toISOString();
  const { error: requestUpdateError } = await admin
    .from("document_requests")
    .update({
      payment_status: paid ? "paid" : "unpaid",
      status: paid ? "pending" : "cancelled",
      updated_at: timestamp,
    })
    .eq("id", documentRequest.id)
    .in("status", ["pending_payment", "cancelled"]);
  if (requestUpdateError) {
    console.error("Could not apply a Xendit payment result to a request.", requestUpdateError);
    return NextResponse.json({ message: "Payment status could not be saved." }, { status: 503 });
  }

  const { error: paymentUpdateError } = await admin
    .from("xendit_document_payments")
    .update({
      status: paid ? "paid" : "expired",
      paid_at: paid ? timestamp : null,
      updated_at: timestamp,
    })
    .eq("id", payment.id);
  if (paymentUpdateError) {
    console.error("Could not save a Xendit payment status.", paymentUpdateError);
    return NextResponse.json({ message: "Payment status could not be saved." }, { status: 503 });
  }
  return NextResponse.json({ received: true });
}
