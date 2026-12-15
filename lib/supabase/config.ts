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
    throw new SupabaseConfigurationError(
      "Supabase public configuration is missing. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (or the supported NEXT_PUBLIC_* alternatives).",
    );
  }
  return { url, publishableKey };
}

export function requireSupabaseAdminConfig() {
  const url = firstConfigured(process.env.SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_URL);
  const secretKey = firstConfigured(process.env.SUPABASE_SECRET_KEY, process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !secretKey) {
    throw new SupabaseConfigurationError(
      "Supabase server configuration is missing. Set SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY).",
    );
  }
  return { url, secretKey };
}
