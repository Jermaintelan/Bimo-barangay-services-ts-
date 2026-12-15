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
    { message: error.message },
    { status: 503 },
  );
}
