import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";
import { otpMatches } from "@/lib/otp";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";
import { requireSupabasePublicConfig } from "@/lib/supabase/config";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const verifySchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
  code: z.string().regex(/^\d{6}$/),
});

export async function POST(request: Request) {
  const parsed = verifySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter the 6-digit sign-in code sent to your email." }, { status: 400 });
  }

  let admin;
  try {
    admin = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: challenge, error: challengeError } = await admin
    .from("resident_login_challenges")
    .select("user_id, code_digest, expires_at, attempts, consumed_at")
    .eq("email", parsed.data.email)
    .maybeSingle();
  if (challengeError) {
    console.error("Could not load a resident sign-in challenge.", challengeError);
    return NextResponse.json({ message: "Sign-in verification is temporarily unavailable." }, { status: 503 });
  }
  if (!challenge || challenge.consumed_at) {
    return NextResponse.json({ message: "This sign-in code is no longer valid. Sign in again to request a new code." }, { status: 400 });
  }
  if (new Date(challenge.expires_at).getTime() <= Date.now()) {
    return NextResponse.json({ message: "This sign-in code has expired. Sign in again to request a new code." }, { status: 400 });
  }
  if (challenge.attempts >= 5) {
    return NextResponse.json({ message: "Too many incorrect codes. Sign in again to request a new code." }, { status: 429 });
  }

  let matches: boolean;
  try {
    matches = otpMatches(parsed.data.email, parsed.data.code, challenge.code_digest);
  } catch (error) {
    console.error("Could not verify a resident sign-in code.", error);
    return NextResponse.json({ message: "Sign-in verification is not configured. Contact the Barangay Office for help." }, { status: 503 });
  }
  if (!matches) {
    const { data: updatedChallenge, error: updateError } = await admin
      .from("resident_login_challenges")
      .update({ attempts: challenge.attempts + 1 })
      .eq("user_id", challenge.user_id)
      .eq("attempts", challenge.attempts)
      .is("consumed_at", null)
      .select("attempts")
      .maybeSingle();
    if (updateError) {
      console.error("Could not update a resident sign-in attempt.", updateError);
      return NextResponse.json({ message: "Sign-in verification is temporarily unavailable." }, { status: 503 });
    }
    if (!updatedChallenge) {
      return NextResponse.json({ message: "The sign-in code changed. Check your email and try the newest code." }, { status: 409 });
    }
    return NextResponse.json(
      { message: updatedChallenge.attempts >= 5 ? "Too many incorrect codes. Sign in again to request a new code." : "That sign-in code is incorrect." },
      { status: updatedChallenge.attempts >= 5 ? 429 : 400 },
    );
  }

  let publicConfig;
  try {
    publicConfig = requireSupabasePublicConfig();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const temporaryAuth = createClient(publicConfig.url, publicConfig.publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data: authenticated, error: passwordError } = await temporaryAuth.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (passwordError || !authenticated.user || authenticated.user.id !== challenge.user_id) {
    return NextResponse.json({ message: "Email or password is incorrect." }, { status: 401 });
  }
  const { data: profile, error: profileError } = await temporaryAuth
    .from("resident_profiles")
    .select("status")
    .eq("id", challenge.user_id)
    .maybeSingle();
  if (profileError) {
    console.error("Could not re-check resident eligibility during sign-in.", profileError);
    return NextResponse.json({ message: "Your account could not be checked. Please try again later." }, { status: 503 });
  }
  if (!profile || profile.status !== "active") {
    return NextResponse.json({ message: "This resident account is not active. Contact the Barangay Office for help." }, { status: 403 });
  }

  const consumedAt = new Date().toISOString();
  const { data: consumedChallenge, error: consumeError } = await admin
    .from("resident_login_challenges")
    .update({ consumed_at: consumedAt })
    .eq("user_id", challenge.user_id)
    .eq("attempts", challenge.attempts)
    .is("consumed_at", null)
    .gt("expires_at", consumedAt)
    .lt("attempts", 5)
    .select("user_id")
    .maybeSingle();
  if (consumeError) {
    console.error("Could not consume a resident sign-in code.", consumeError);
    return NextResponse.json({ message: "Sign-in verification is temporarily unavailable." }, { status: 503 });
  }
  if (!consumedChallenge) {
    return NextResponse.json({ message: "This sign-in code has already been used or expired. Sign in again to request a new code." }, { status: 409 });
  }

  let resident;
  try {
    resident = await createSupabaseServer();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { error: signInError } = await resident.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (signInError) {
    console.error("Could not establish a resident session after second-factor verification.", signInError);
    return NextResponse.json({ message: "Sign-in could not be completed. Please start again." }, { status: 401 });
  }

  return NextResponse.json({ message: "Your sign-in has been verified." });
}
