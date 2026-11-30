import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSupabasePublicConfig } from "@/lib/supabase/config";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const loginSchema = z.object({
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
});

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

  const cookieStore = await cookies();
  const supabase = createServerClient(supabaseConfig.url, supabaseConfig.publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
      },
    },
  });
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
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
    await supabase.auth.signOut();
    return NextResponse.json({ message: "This resident account is not active. Contact the Barangay Office for help." }, { status: 403 });
  }

  return NextResponse.json({ message: "Welcome back." });
}
