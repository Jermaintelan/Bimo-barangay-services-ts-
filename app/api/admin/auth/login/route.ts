import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { z } from "zod";
import { otpMatches } from "@/lib/otp";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { requireSupabasePublicConfig } from "@/lib/supabase/config";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const loginSchema = z.object({
  email: z.email().transform((value) => value.trim().toLowerCase()),
  code: z.string().regex(/^\d{6}$/),
  password: z.string().min(1).max(128),
});

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter your email, 6-digit security code, and password." }, { status: 400 });
  }

  let admin;
  try {
    admin = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }

  const { data: staff, error: staffError } = await admin
    .from("staff_profiles")
    .select("id, full_name, role, status")
    .eq("email", parsed.data.email)
    .maybeSingle();
  if (staffError) {
    console.error("Could not check the staff account during login.", staffError);
    return NextResponse.json({ message: "Staff login is temporarily unavailable." }, { status: 503 });
  }
  if (!staff || staff.status !== "active") {
    return NextResponse.json({ message: "The staff account was not found or is disabled." }, { status: 403 });
  }

  const { data: verification, error: verificationError } = await admin
    .from("staff_login_verifications")
    .select("code_digest, expires_at, attempts")
    .eq("email", parsed.data.email)
    .maybeSingle();
  if (verificationError) {
    console.error("Could not load a staff login verification code.", verificationError);
    return NextResponse.json({ message: "Staff login is temporarily unavailable." }, { status: 503 });
  }
  if (!verification || new Date(verification.expires_at).getTime() <= Date.now()) {
    return NextResponse.json({ message: "The security code is invalid or expired. Request a new code." }, { status: 401 });
  }
  if (verification.attempts >= 5) {
    return NextResponse.json({ message: "Too many incorrect code attempts. Request a new code." }, { status: 429 });
  }

  let supabaseConfig;
  try {
    supabaseConfig = requireSupabasePublicConfig();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const cookieStore = await cookies();
  const sessionClient = createServerClient(supabaseConfig.url, supabaseConfig.publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
      },
    },
  });
  const { data: authData, error: authError } = await sessionClient.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (authError || !authData.user || authData.user.id !== staff.id) {
    if (authData.user) await sessionClient.auth.signOut();
    return NextResponse.json({ message: "Email or password is incorrect." }, { status: 401 });
  }

  let validCode = false;
  try {
    validCode = otpMatches(parsed.data.email, parsed.data.code, verification.code_digest);
  } catch (error) {
    console.error("Staff OTP signing is not configured.", error);
    await sessionClient.auth.signOut();
    return NextResponse.json({ message: "Staff login is not configured. Contact the site administrator." }, { status: 503 });
  }
  if (!validCode) {
    const { error: attemptError } = await admin
      .from("staff_login_verifications")
      .update({ attempts: verification.attempts + 1 })
      .eq("email", parsed.data.email)
      .eq("code_digest", verification.code_digest);
    if (attemptError) console.error("Could not update the staff OTP attempt counter.", attemptError);
    await sessionClient.auth.signOut();
    return NextResponse.json({ message: "The security code is incorrect." }, { status: 401 });
  }

  const { data: consumedCode, error: consumeError } = await admin
    .from("staff_login_verifications")
    .delete()
    .eq("email", parsed.data.email)
    .eq("code_digest", verification.code_digest)
    .gt("expires_at", new Date().toISOString())
    .lt("attempts", 5)
    .select("email");
  if (consumeError || !consumedCode?.length) {
    await sessionClient.auth.signOut();
    return NextResponse.json({ message: "The security code expired or was already used. Request a new code." }, { status: 401 });
  }

  const { error: lastLoginError } = await admin
    .from("staff_profiles")
    .update({ last_login: new Date().toISOString() })
    .eq("id", staff.id);
  if (lastLoginError) console.error("Could not update the staff last-login timestamp.", lastLoginError);

  return NextResponse.json({ message: "Staff verification successful.", fullName: staff.full_name, role: staff.role });
}
