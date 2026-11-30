import { NextResponse } from "next/server";

export class SupabaseConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupabaseConfigurationError";
  }
}

export function supabaseConfigurationResponse(error: unknown) {
  if (!(error instanceof SupabaseConfigurationError)) throw error;
  return NextResponse.json(
    { message: "Supabase is not configured. Set SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, and SUPABASE_SECRET_KEY in the app environment, then restart or redeploy." },
    { status: 503 },
  );
}
