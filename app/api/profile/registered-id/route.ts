import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

export async function GET() {
  let resident;
  try {
    resident = await createSupabaseServer();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: authData, error: authError } = await resident.auth.getUser();
  if (authError || !authData.user) {
    return NextResponse.json({ message: "Sign in to verify your resident identity." }, { status: 401 });
  }
  let admin;
  try {
    admin = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: profile, error: profileError } = await admin
    .from("resident_profiles")
    .select("valid_id_front_path")
    .eq("id", authData.user.id)
    .maybeSingle();
  if (profileError || !profile?.valid_id_front_path) {
    if (profileError) console.error("Could not find a resident's registered ID image.", profileError);
    return NextResponse.json({ message: "Your registered ID is unavailable. Contact barangay staff for assistance." }, { status: 404 });
  }
  const { data, error } = await admin.storage
    .from("resident-documents")
    .download(profile.valid_id_front_path);
  if (error || !data) {
    if (error) console.error("Could not load a resident's registered ID image.", error);
    return NextResponse.json({ message: "Your registered ID could not be loaded. Please try again later." }, { status: 503 });
  }
  return new Response(data, {
    headers: {
      "Content-Type": data.type || "application/octet-stream",
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
