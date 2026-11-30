import { NextResponse } from "next/server";
import { z } from "zod";
import { otpMatches } from "@/lib/otp";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const requestSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  code: z.string().regex(/^\d{6}$/),
  password: z.string().min(8).max(128).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/),
});

export async function POST(request: Request) {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter a valid code and a password with at least 8 characters, including upper- and lowercase letters and a number." }, { status: 400 });
  }

  const { email, code, password } = parsed.data;
  let supabase;
  try {
    supabase = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: reset, error: resetError } = await supabase
    .from("password_resets")
    .select("code_digest, expires_at, attempts, used_at")
    .eq("email", email)
    .maybeSingle();
  if (resetError) {
    console.error("Could not load a password-reset code.", resetError);
    return NextResponse.json({ message: "Password reset is temporarily unavailable." }, { status: 503 });
  }
  if (!reset || reset.used_at || new Date(reset.expires_at).getTime() <= Date.now()) {
    return NextResponse.json({ message: "That reset code has expired. Request a new one and try again." }, { status: 400 });
  }
  if (reset.attempts >= 5) {
    return NextResponse.json({ message: "Too many incorrect attempts. Request a new code." }, { status: 429 });
  }
  if (!otpMatches(email, `password-reset:${code}`, reset.code_digest)) {
    const { error: updateError } = await supabase
      .from("password_resets")
      .update({ attempts: reset.attempts + 1 })
      .eq("email", email);
    if (updateError) {
      console.error("Could not update a password-reset attempt.", updateError);
      return NextResponse.json({ message: "Password reset is temporarily unavailable." }, { status: 503 });
    }
    return NextResponse.json({ message: "The reset code is incorrect." }, { status: 400 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("resident_profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (profileError || !profile) {
    if (profileError) console.error("Could not find a resident profile for password reset.", profileError);
    return NextResponse.json({ message: "This password reset could not be completed. Contact the Barangay Office for help." }, { status: 400 });
  }

  const { data: consumed, error: consumeError } = await supabase
    .from("password_resets")
    .update({ used_at: new Date().toISOString() })
    .eq("email", email)
    .is("used_at", null)
    .gt("expires_at", new Date().toISOString())
    .select("email")
    .maybeSingle();
  if (consumeError || !consumed) {
    if (consumeError) console.error("Could not consume a password-reset code.", consumeError);
    return NextResponse.json({ message: "That reset code was already used. Request a new one to try again." }, { status: 409 });
  }

  const { error: passwordError } = await supabase.auth.admin.updateUserById(profile.id, { password });
  if (passwordError) {
    console.error("Could not update a resident's password.", passwordError);
    return NextResponse.json({ message: "Your password could not be changed. Request a new reset code and try again." }, { status: 503 });
  }
  return NextResponse.json({ message: "Your password has been reset. You can now sign in." });
}
