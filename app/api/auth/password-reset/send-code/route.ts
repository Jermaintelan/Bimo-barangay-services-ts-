import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { sendPasswordResetCode } from "@/lib/email";
import { digestOtp } from "@/lib/otp";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const requestSchema = z.object({ email: z.email().transform((value) => value.toLowerCase()) });

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });

  const email = parsed.data.email;
  let supabase;
  try {
    supabase = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: previous, error: previousError } = await supabase
    .from("password_resets")
    .select("sent_at")
    .eq("email", email)
    .maybeSingle();
  if (previousError) {
    console.error("Could not check the password-reset send limit.", previousError);
    return NextResponse.json({ message: "Password reset is temporarily unavailable." }, { status: 503 });
  }
  if (previous?.sent_at && Date.now() - new Date(previous.sent_at).getTime() < 60_000) {
    return NextResponse.json({ message: "Please wait a minute before requesting another code." }, { status: 429 });
  }

  const code = String(randomInt(100_000, 1_000_000));
  const { error: saveError } = await supabase.from("password_resets").upsert(
    {
      email,
      code_digest: digestOtp(email, `password-reset:${code}`),
      expires_at: new Date(Date.now() + 15 * 60_000).toISOString(),
      attempts: 0,
      sent_at: new Date().toISOString(),
      used_at: null,
    },
    { onConflict: "email" },
  );
  if (saveError) {
    console.error("Could not save a password-reset code.", saveError);
    return NextResponse.json({ message: "Password reset is temporarily unavailable." }, { status: 503 });
  }

  try {
    await sendPasswordResetCode(email, code);
  } catch (error) {
    console.error("Could not send a password-reset email.", error);
    const { error: deleteError } = await supabase.from("password_resets").delete().eq("email", email);
    if (deleteError) console.error("Could not remove an unsent password-reset code.", deleteError);
    return NextResponse.json({ message: "We could not send the reset email. Please try again later." }, { status: 502 });
  }
  return NextResponse.json({ message: "If this email belongs to a resident account, a reset code has been sent." });
}
