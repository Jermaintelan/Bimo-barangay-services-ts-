import { NextResponse } from "next/server";
import { z } from "zod";
import { otpMatches } from "@/lib/otp";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const requestSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  code: z.string().regex(/^\d{6}$/),
});

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter the 6-digit code sent to your email." }, { status: 400 });
  }

  const { email, code } = parsed.data;
  let supabase;
  try {
    supabase = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: existingResident, error: residentError } = await supabase
    .from("resident_profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (residentError) {
    console.error("Could not check whether the email already belongs to a resident.", residentError);
    return NextResponse.json({ message: "Email verification is temporarily unavailable." }, { status: 503 });
  }
  if (existingResident) {
    return NextResponse.json(
      { message: "This email is already registered and verified. Please sign in instead." },
      { status: 409 },
    );
  }

  const { data: verification, error } = await supabase
    .from("email_verifications")
    .select("code_digest, expires_at, attempts, verified_at")
    .eq("email", email)
    .maybeSingle();

  if (error) {
    console.error("Could not load an email verification code.", error);
    return NextResponse.json({ message: "Email verification is temporarily unavailable." }, { status: 503 });
  }
  if (!verification || new Date(verification.expires_at).getTime() <= Date.now()) {
    return NextResponse.json({ message: "That code has expired. Request a new one and try again." }, { status: 400 });
  }
  if (verification.verified_at) {
    return NextResponse.json({ message: "This email address is already verified. Continue registration or sign in instead." });
  }
  if (verification.attempts >= 5) {
    return NextResponse.json({ message: "Too many incorrect attempts. Request a new code." }, { status: 429 });
  }

  if (!otpMatches(email, code, verification.code_digest)) {
    const { error: updateError } = await supabase
      .from("email_verifications")
      .update({ attempts: verification.attempts + 1 })
      .eq("email", email);
    if (updateError) {
      console.error("Could not update an email verification attempt.", updateError);
      return NextResponse.json({ message: "Email verification is temporarily unavailable." }, { status: 503 });
    }
    return NextResponse.json({ message: "The verification code is incorrect." }, { status: 400 });
  }

  const { error: updateError } = await supabase
    .from("email_verifications")
    .update({ verified_at: new Date().toISOString() })
    .eq("email", email);
  if (updateError) {
    console.error("Could not confirm an email verification code.", updateError);
    return NextResponse.json({ message: "Email verification is temporarily unavailable." }, { status: 503 });
  }

  return NextResponse.json({ message: "Email verified successfully." });
}
