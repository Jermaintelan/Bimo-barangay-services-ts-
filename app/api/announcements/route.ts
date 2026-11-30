import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

export async function GET() {
  let supabase;
  try {
    supabase = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data, error } = await supabase
    .from("announcements")
    .select("id, title, category, content, created_at")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(4);
  if (error) {
    console.error("Could not load published announcements.", error);
    return NextResponse.json({ message: "Community updates are temporarily unavailable." }, { status: 503 });
  }
  return NextResponse.json({ announcements: data });
}
