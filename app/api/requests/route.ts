import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyIdentityResult } from "@/lib/identity-token";
import { createXenditInvoice } from "@/lib/xendit";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const requestSchema = z.object({
  documentCode: z.string().min(1).max(50),
  purpose: z.string().trim().min(3).max(255),
  copies: z.coerce.number().int().min(1).max(20),
  notes: z.string().trim().max(1000).optional().default(""),
  verificationToken: z.string().min(1),
  paymentMethod: z.enum(["GCASH", "PAYMAYA"]).optional(),
});

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Choose a document and enter a valid purpose before submitting." }, { status: 400 });
  }
  let resident;
  try {
    resident = await createSupabaseServer();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: authData, error: authError } = await resident.auth.getUser();
  if (authError || !authData.user) {
    return NextResponse.json({ message: "Sign in before requesting a document." }, { status: 401 });
  }

  let identity: Awaited<ReturnType<typeof verifyIdentityResult>>;
  try {
    identity = await verifyIdentityResult(parsed.data.verificationToken);
  } catch {
    return NextResponse.json({ message: "Your face verification expired. Repeat the live camera check." }, { status: 400 });
  }
  if (
    identity.context !== "document_request" ||
    identity.userId !== authData.user.id ||
    identity.email !== authData.user.email?.toLowerCase() ||
    !identity.jti ||
    Number(identity.faceMatchScore) < 80 ||
    Number(identity.livenessScore) < 50
  ) {
    return NextResponse.json({ message: "Complete the registered-ID face verification before submitting a request." }, { status: 400 });
  }

  const { data: profile, error: profileError } = await resident
    .from("resident_profiles")
    .select("status, identity_verification_status")
    .eq("id", authData.user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Could not load resident eligibility for a document request.", profileError);
    return NextResponse.json({ message: "Your resident account could not be checked. Try again later." }, { status: 503 });
  }
  if (!profile || profile.status !== "active" || profile.identity_verification_status !== "verified") {
    return NextResponse.json({ message: "Your resident account must be active and verified before requesting documents." }, { status: 403 });
  }

  let admin;
  try {
    admin = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: document, error: documentError } = await admin
    .from("document_types")
    .select("code, name, fee_amount, is_free")
    .eq("code", parsed.data.documentCode)
    .eq("status", "active")
    .maybeSingle();
  if (documentError || !document) {
    if (documentError) console.error("Could not load the selected document type.", documentError);
    return NextResponse.json({ message: "That document service is unavailable. Refresh the list and try again." }, { status: documentError ? 503 : 400 });
  }

  const copies = parsed.data.copies;
  const feeAmount = document.is_free || Number(document.fee_amount) <= 0 ? 0 : Number(document.fee_amount) * copies;
  const paymentMethod = parsed.data.paymentMethod;
  if (feeAmount > 0 && !paymentMethod) {
    return NextResponse.json({ message: "Choose GCash or Maya before continuing to payment." }, { status: 400 });
  }

  const verificationId = randomBytes(24).toString("hex");
  const { error: consumeError } = await admin.from("identity_verifications").insert({
    verification_token_id: identity.jti,
    user_id: authData.user.id,
    context: "document_request",
    face_match_score: Number(identity.faceMatchScore),
    liveness_score: Number(identity.livenessScore),
    face_match_status: "verified",
    liveness_status: "verified",
  });
  if (consumeError) {
    console.error("Could not record or consume a document-request verification token.", consumeError);
    return NextResponse.json({ message: "This verification has already been used or could not be recorded. Complete a new face check." }, { status: 409 });
  }

  const referenceNo = `REQ-${new Date().getFullYear()}-${verificationId.slice(0, 6).toUpperCase()}`;
  const { data: createdRequest, error: createError } = await admin
    .from("document_requests")
    .insert({
      reference_no: referenceNo,
      user_id: authData.user.id,
      doc_type: document.code,
      purpose: parsed.data.purpose,
      copies,
      notes: parsed.data.notes || null,
      fee_amount: feeAmount,
      payment_status: feeAmount === 0 ? "free" : "unpaid",
      status: feeAmount === 0 ? "pending" : "pending_payment",
    })
    .select("id, reference_no")
    .single();
  if (createError || !createdRequest) {
    console.error("Could not save a resident document request.", createError);
    return NextResponse.json({ message: "Your request could not be saved. Please run a new face check and try again." }, { status: 503 });
  }

  if (feeAmount === 0) {
    return NextResponse.json({
      message: "Your document request has been submitted.",
      referenceNo: createdRequest.reference_no,
    }, { status: 201 });
  }

  if (!paymentMethod) {
    return NextResponse.json({ message: "Choose GCash or Maya before continuing to payment." }, { status: 400 });
  }

  try {
    const invoice = await createXenditInvoice({
      referenceNo: createdRequest.reference_no,
      amount: feeAmount,
      email: authData.user.email || "",
      documentName: document.name,
      paymentMethod,
    });
    const { error: paymentInsertError } = await admin.from("xendit_document_payments").insert({
      request_id: createdRequest.id,
      invoice_id: invoice.id,
      payment_method: parsed.data.paymentMethod,
      amount: feeAmount,
    });
    if (paymentInsertError) {
      console.error("Could not save the Xendit invoice record.", paymentInsertError);
      throw new Error("The payment could not be linked to your request. Please contact the barangay office.");
    }
    return NextResponse.json({
      message: "Continue to Xendit to complete your payment.",
      referenceNo: createdRequest.reference_no,
      checkoutUrl: invoice.invoice_url,
    }, { status: 201 });
  } catch (error) {
    const { error: cancelError } = await admin
      .from("document_requests")
      .update({ status: "cancelled", updated_at: new Date().toISOString() })
      .eq("id", createdRequest.id)
      .eq("status", "pending_payment");
    if (cancelError) console.error("Could not cancel a request after payment setup failed.", cancelError);
    return NextResponse.json({
      message: error instanceof Error ? error.message : "The payment page could not be created. Please try again.",
    }, { status: 502 });
  }
}
