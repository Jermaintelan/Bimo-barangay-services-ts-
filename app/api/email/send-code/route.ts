import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { sendVerificationCode } from "@/lib/email";
import { digestOtp } from "@/lib/otp";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const requestSchema = z.object({ email: z.email().transform((value) => value.toLowerCase()) });
const resendCooldownMs = 2 * 60_000;

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
  }

  const email = parsed.data.email;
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

  const { data: previous, error: previousError } = await supabase
    .from("email_verifications")
    .select("sent_at")
    .eq("email", email)
    .maybeSingle();
  if (previousError) {
    console.error("Could not check the email verification cooldown.", previousError);
    return NextResponse.json({ message: "Email verification is temporarily unavailable." }, { status: 503 });
  }

  if (previous?.sent_at) {
    const remainingMs = resendCooldownMs - (Date.now() - new Date(previous.sent_at).getTime());
    if (remainingMs > 0) {
      return NextResponse.json(
        {
          message: "Please wait two minutes before requesting another code.",
          retryAfterSeconds: Math.ceil(remainingMs / 1000),
        },
        { status: 429 },
      );
    }
  }

  const code = String(randomInt(100_000, 1_000_000));
  const expiresAt = new Date(Date.now() + 10 * 60_000).toISOString();
  let codeDigest: string;
  try {
    codeDigest = digestOtp(email, code);
  } catch (error) {
    console.error("Could not secure an email verification code.", error);
    return NextResponse.json(
      { message: "Set APP_SECRET to a random value of at least 32 characters, then restart the Next.js server." },
      { status: 500 },
    );
  }
  const { error: saveError } = await supabase.from("email_verifications").upsert(
    { email, code_digest: codeDigest, expires_at: expiresAt, attempts: 0, verified_at: null, sent_at: new Date().toISOString() },
    { onConflict: "email" },
  );
  if (saveError) {
    console.error("Could not save an email verification code.", saveError);
    return NextResponse.json({ message: "Email verification is temporarily unavailable." }, { status: 503 });
  }

  try {
    await sendVerificationCode(email, code);
  } catch (error) {
    console.error("Could not send an email verification code.", error);
    await supabase.from("email_verifications").delete().eq("email", email);
    const authenticationFailed =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "EAUTH";
    return NextResponse.json(
      {
        message: authenticationFailed
          ? "The email server rejected its SMTP login. For Gmail, set SMTP_PASSWORD to a Google App Password and confirm SMTP_USER is your Gmail address."
          : "We could not send the verification email. Please try again later.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ message: "A verification code has been sent to your email address." });
}
