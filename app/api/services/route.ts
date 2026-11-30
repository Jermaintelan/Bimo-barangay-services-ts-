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
    .from("document_types")
    .select("id, code, name, category, icon, fee_amount, is_free, processing_time, validity, description, requirements")
    .eq("status", "active")
    .order("category")
    .order("name");
  if (error) {
    console.error("Could not load active document services.", error);
    return NextResponse.json({ message: "Document services are temporarily unavailable." }, { status: 503 });
  }
  return NextResponse.json({ services: data });
}
