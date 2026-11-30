import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAdminConfig } from "@/lib/supabase/config";

export function createSupabaseAdmin() {
  const { url, secretKey } = requireSupabaseAdminConfig();
  return createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
