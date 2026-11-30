import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { digestOtp } from "@/lib/otp";
import { sendAdminLoginCode } from "@/lib/email";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const requestSchema = z.object({
  email: z.email().transform((value) => value.trim().toLowerCase()),
});

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter the email address registered to your staff account." }, { status: 400 });
  }

  let admin;
  try {
    admin = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }

  const { data: staff, error: staffError } = await admin
    .from("staff_profiles")
    .select("id, email, full_name, status")
    .eq("email", parsed.data.email)
    .maybeSingle();
  if (staffError) {
    console.error("Could not check the staff account for an OTP request.", staffError);
    return NextResponse.json({ message: "Staff login is temporarily unavailable." }, { status: 503 });
  }
  if (!staff || staff.status !== "active") {
    return NextResponse.json({ message: "That email is not registered to an active staff account." }, { status: 403 });
  }

  const { data: previousCode, error: previousCodeError } = await admin
    .from("staff_login_verifications")
    .select("sent_at")
    .eq("email", parsed.data.email)
    .maybeSingle();
  if (previousCodeError) {
    console.error("Could not check the previous staff verification code.", previousCodeError);
    return NextResponse.json({ message: "Staff login is temporarily unavailable." }, { status: 503 });
  }
  if (previousCode && Date.now() - new Date(previousCode.sent_at).getTime() < 60_000) {
    return NextResponse.json({ message: "Please wait a minute before requesting another code." }, { status: 429 });
  }

  const code = String(randomInt(100_000, 1_000_000));
  let codeDigest: string;
  try {
    codeDigest = digestOtp(parsed.data.email, code);
  } catch (error) {
    console.error("Staff OTP signing is not configured.", error);
    return NextResponse.json({ message: "Staff login is not configured. Contact the site administrator." }, { status: 503 });
  }

  const { error: saveError } = await admin.from("staff_login_verifications").upsert({
    email: parsed.data.email,
    code_digest: codeDigest,
    expires_at: new Date(Date.now() + 10 * 60_000).toISOString(),
    attempts: 0,
    sent_at: new Date().toISOString(),
  });
  if (saveError) {
    console.error("Could not save a staff verification code.", saveError);
    return NextResponse.json({ message: "Could not start staff verification. Please try again." }, { status: 503 });
  }

  try {
    await sendAdminLoginCode(parsed.data.email, staff.full_name, code);
  } catch (error) {
    console.error("Could not send a staff login verification code.", error);
    const { error: deleteError } = await admin.from("staff_login_verifications").delete().eq("email", parsed.data.email).eq("code_digest", codeDigest);
    if (deleteError) console.error("Could not clear the unsent staff verification code.", deleteError);
    return NextResponse.json({ message: "The security code could not be emailed. Check the email service configuration." }, { status: 503 });
  }

  return NextResponse.json({ message: "A 6-digit security code was sent to your registered staff email.", email: parsed.data.email });
}
