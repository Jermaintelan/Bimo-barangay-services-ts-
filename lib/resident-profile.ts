import "server-only";
import { createSupabaseServer } from "@/lib/supabase/server";
import { SupabaseConfigurationError } from "@/lib/supabase/errors";

export type ResidentSummary = {
  first_name: string;
  middle_name: string | null;
  last_name: string;
  suffix: string | null;
};

export async function getCurrentResidentSummary(): Promise<ResidentSummary | null> {
  let supabase;
  try {
    supabase = await createSupabaseServer();
  } catch (error) {
    if (!(error instanceof SupabaseConfigurationError)) throw error;
    console.error("Resident-specific navigation is unavailable because Supabase is not configured.", error.message);
    return null;
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) {
    console.error("Could not check the current resident session.", authError);
    return null;
  }
  if (!authData.user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("resident_profiles")
    .select("first_name, middle_name, last_name, suffix")
    .eq("id", authData.user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Could not load the current resident name.", profileError);
    return null;
  }
  return profile;
}

export function residentDisplayName(profile: ResidentSummary) {
  return [profile.first_name, profile.middle_name, profile.last_name, profile.suffix]
    .filter(Boolean)
    .join(" ");
}
