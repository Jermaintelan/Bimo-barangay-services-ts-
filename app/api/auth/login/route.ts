import { randomInt } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";
import { sendResidentLoginCode } from "@/lib/email";
import { digestOtp } from "@/lib/otp";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { requireSupabasePublicConfig } from "@/lib/supabase/config";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const loginSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
});
const resendCooldownMs = 2 * 60_000;

function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.length > 2 ? `${local[0]}…${local.at(-1)}` : `${local[0]}…`;
  return `${visible}@${domain}`;
}

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter a valid email address and password." }, { status: 400 });
  }
  let supabaseConfig;
  try {
    supabaseConfig = requireSupabasePublicConfig();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }

  const supabase = createClient(supabaseConfig.url, supabaseConfig.publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    let admin;
    try {
      admin = createSupabaseAdmin();
    } catch (configError) {
      return supabaseConfigurationResponse(configError);
    }
    const { data: resident, error: lookupError } = await admin
      .from("resident_profiles")
      .select("id")
      .eq("email", parsed.data.email)
      .maybeSingle();
    if (lookupError) {
      console.error("Could not check whether a resident account exists for sign-in.", lookupError);
      return NextResponse.json({ message: "Sign-in is temporarily unavailable. Please try again." }, { status: 503 });
    }
    if (!resident) {
      return NextResponse.json(
        { message: "No resident account is registered with this email. Please register before signing in." },
        { status: 404 },
      );
    }
    return NextResponse.json({ message: "Email or password is incorrect." }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("resident_profiles")
    .select("status")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Could not check the resident account status.", profileError);
    await supabase.auth.signOut();
    return NextResponse.json({ message: "Your account could not be checked. Please try again later." }, { status: 503 });
  }
  if (!profile || profile.status !== "active") {
    return NextResponse.json({ message: "This resident account is not active. Contact the Barangay Office for help." }, { status: 403 });
  }

  let admin;
  try {
    admin = createSupabaseAdmin();
  } catch (configError) {
    return supabaseConfigurationResponse(configError);
  }
  const { data: previous, error: previousError } = await admin
    .from("resident_login_challenges")
    .select("sent_at")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (previousError) {
    console.error("Could not check the resident sign-in verification cooldown.", previousError);
    return NextResponse.json({ message: "Sign-in verification is temporarily unavailable." }, { status: 503 });
  }
  if (previous?.sent_at) {
    const remainingMs = resendCooldownMs - (Date.now() - new Date(previous.sent_at).getTime());
    if (remainingMs > 0) {
      return NextResponse.json(
        {
          message: "A sign-in code was recently sent. Check your email or wait before requesting another.",
          mfaRequired: true,
          emailHint: maskEmail(data.user.email || parsed.data.email),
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
    codeDigest = digestOtp(parsed.data.email, code);
  } catch (digestError) {
    console.error("Could not secure a resident sign-in code.", digestError);
    return NextResponse.json(
      { message: "Sign-in verification is not configured. Contact the Barangay Office for help." },
      { status: 503 },
    );
  }

  const sentAt = new Date().toISOString();
  const { error: saveError } = await admin.from("resident_login_challenges").upsert(
    {
      user_id: data.user.id,
      email: parsed.data.email,
      code_digest: codeDigest,
      expires_at: expiresAt,
      attempts: 0,
      sent_at: sentAt,
      consumed_at: null,
    },
    { onConflict: "user_id" },
  );
  if (saveError) {
    console.error("Could not save a resident sign-in code.", saveError);
    return NextResponse.json({ message: "Sign-in verification is temporarily unavailable." }, { status: 503 });
  }

  try {
    await sendResidentLoginCode(data.user.email || parsed.data.email, code);
  } catch (sendError) {
    console.error("Could not send a resident sign-in code.", sendError);
    const { error: deleteError } = await admin
      .from("resident_login_challenges")
      .delete()
      .eq("user_id", data.user.id);
    if (deleteError) console.error("Could not remove an unsent resident sign-in code.", deleteError);
    return NextResponse.json({ message: "We could not send your sign-in code. Please try again later." }, { status: 502 });
  }

  return NextResponse.json({
    message: "A sign-in code has been sent to your registered email.",
    mfaRequired: true,
    emailHint: maskEmail(data.user.email || parsed.data.email),
    retryAfterSeconds: Math.ceil(resendCooldownMs / 1000),
  });
}
