import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const referenceSchema = z.string().trim().min(8).max(50);

export async function GET(request: Request) {
  let resident;
  try {
    resident = await createSupabaseServer();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: authData, error: authError } = await resident.auth.getUser();
  if (authError || !authData.user) {
    return NextResponse.json({ message: "Sign in to check your payment." }, { status: 401 });
  }
  const referenceNo = referenceSchema.safeParse(new URL(request.url).searchParams.get("reference"));
  if (!referenceNo.success) {
    return NextResponse.json({ message: "Enter a valid request reference." }, { status: 400 });
  }
  let admin;
  try {
    admin = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: documentRequest, error } = await admin
    .from("document_requests")
    .select("reference_no, payment_status")
    .eq("reference_no", referenceNo.data.toUpperCase())
    .eq("user_id", authData.user.id)
    .maybeSingle();
  if (error) {
    console.error("Could not check a resident payment status.", error);
    return NextResponse.json({ message: "Payment status could not be checked." }, { status: 503 });
  }
  if (!documentRequest) {
    return NextResponse.json({ message: "Request not found." }, { status: 404 });
  }
  return NextResponse.json({
    referenceNo: documentRequest.reference_no,
    paymentStatus: documentRequest.payment_status,
  });
}
