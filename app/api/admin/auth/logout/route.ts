import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireSupabasePublicConfig } from "@/lib/supabase/config";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

export async function POST() {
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
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Could not sign out the staff account.", error);
    return NextResponse.json({ message: "Sign out failed. Please retry." }, { status: 503 });
  }
  return NextResponse.json({ message: "You have been signed out." });
}
