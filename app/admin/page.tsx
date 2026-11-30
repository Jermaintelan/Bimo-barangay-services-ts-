import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";
import { resolveStaffActor } from "@/lib/admin-auth";
import { SupabaseConfigurationError } from "@/lib/supabase/errors";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  let actor;
  let needsConfiguration = false;
  try {
    actor = await resolveStaffActor();
  } catch (error) {
    if (!(error instanceof SupabaseConfigurationError)) throw error;
    needsConfiguration = true;
  }
  if (needsConfiguration) return <main className="mx-auto min-h-screen w-full max-w-3xl px-5 py-10"><SupabaseSetupNotice /></main>;
  if (!actor) redirect("/admin/login");
  return <AdminDashboard fullName={actor.profile.full_name} role={actor.profile.role} email={actor.profile.email || actor.user.email || ""} />;
}
