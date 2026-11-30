import "server-only";
import type { User } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";
import { SupabaseConfigurationError, supabaseConfigurationResponse } from "@/lib/supabase/errors";

export type StaffProfile = {
  id: string;
  email: string | null;
  full_name: string;
  role: "admin" | "staff";
  status: "active" | "disabled";
  last_login: string | null;
};

export type StaffActor = {
  user: User;
  profile: StaffProfile;
  admin: ReturnType<typeof createSupabaseAdmin>;
};

export async function resolveStaffActor(): Promise<StaffActor | null> {
  const sessionClient = await createSupabaseServer();
  const { data, error } = await sessionClient.auth.getUser();
  if (error || !data.user) return null;

  const admin = createSupabaseAdmin();
  const { data: profile, error: profileError } = await admin
    .from("staff_profiles")
    .select("id, email, full_name, role, status, last_login")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError) throw new Error(`Could not load staff account: ${profileError.message}`);
  if (!profile || profile.status !== "active") return null;
  return { user: data.user, profile: profile as StaffProfile, admin };
}

export async function requireStaffApi(options: { adminOnly?: boolean } = {}) {
  let actor: StaffActor | null;
  try {
    actor = await resolveStaffActor();
  } catch (error) {
    if (error instanceof SupabaseConfigurationError) {
      return { actor: null, response: supabaseConfigurationResponse(error) } as const;
    }
    console.error("Could not verify staff portal access.", error);
    return {
      actor: null,
      response: NextResponse.json({ message: "Staff access could not be verified. Please try again." }, { status: 503 }),
    } as const;
  }
  if (!actor) {
    return {
      actor: null,
      response: NextResponse.json({ message: "Sign in with an active staff account to continue." }, { status: 401 }),
    } as const;
  }
  if (options.adminOnly && actor.profile.role !== "admin") {
    return {
      actor: null,
      response: NextResponse.json({ message: "Only Master Administrators can perform this action." }, { status: 403 }),
    } as const;
  }
  return { actor, response: null } as const;
}
