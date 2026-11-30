import "server-only";
import { SupabaseConfigurationError } from "@/lib/supabase/errors";

function firstConfigured(...values: Array<string | undefined>) {
  return values.find((value) => value?.trim())?.trim();
}

export function requireSupabasePublicConfig() {
  const url = firstConfigured(process.env.SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_URL);
  const publishableKey = firstConfigured(
    process.env.SUPABASE_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
  if (!url || !publishableKey) {
    throw new SupabaseConfigurationError("Supabase URL and publishable key are missing.");
  }
  return { url, publishableKey };
}

export function requireSupabaseAdminConfig() {
  const url = firstConfigured(process.env.SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_URL);
  const secretKey = firstConfigured(process.env.SUPABASE_SECRET_KEY, process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !secretKey) {
    throw new SupabaseConfigurationError("Supabase URL and server secret key are missing.");
  }
  return { url, secretKey };
}
