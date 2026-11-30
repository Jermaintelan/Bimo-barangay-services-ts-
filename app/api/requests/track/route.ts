import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const trackSchema = z.object({
  referenceNo: z.string().trim().min(8).max(50),
  email: z.email().transform((value) => value.toLowerCase()),
});

export async function POST(request: Request) {
  const parsed = trackSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter the tracking reference and resident email address." }, { status: 400 });
  }
  let admin;
  try {
    admin = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: serviceRequest, error } = await admin
    .from("document_requests")
    .select("reference_no, user_id, doc_type, purpose, copies, fee_amount, payment_status, status, pickup_date, admin_remarks, created_at, updated_at")
    .eq("reference_no", parsed.data.referenceNo.toUpperCase())
    .maybeSingle();
  if (error) {
    console.error("Could not look up a document request.", error);
    return NextResponse.json({ message: "Request tracking is temporarily unavailable." }, { status: 503 });
  }
  if (!serviceRequest) {
    return NextResponse.json({ message: "No request matches those tracking details." }, { status: 404 });
  }
  const { data: account, error: accountError } = await admin.auth.admin.getUserById(serviceRequest.user_id);
  if (accountError) {
    console.error("Could not verify the email associated with a document request.", accountError);
    return NextResponse.json({ message: "Request tracking is temporarily unavailable." }, { status: 503 });
  }
  if (account.user.email?.toLowerCase() !== parsed.data.email) {
    return NextResponse.json({ message: "No request matches those tracking details." }, { status: 404 });
  }
  return NextResponse.json({
    request: {
      referenceNo: serviceRequest.reference_no,
      documentName: serviceRequest.doc_type,
      purpose: serviceRequest.purpose,
      copies: serviceRequest.copies,
      feeAmount: serviceRequest.fee_amount,
      paymentStatus: serviceRequest.payment_status,
      status: serviceRequest.status,
      pickupDate: serviceRequest.pickup_date,
      remarks: serviceRequest.admin_remarks,
      createdAt: serviceRequest.created_at,
      updatedAt: serviceRequest.updated_at,
    },
  });
}
