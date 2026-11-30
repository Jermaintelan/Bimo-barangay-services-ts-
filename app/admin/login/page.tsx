import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin-login-form";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";
import { SupabaseConfigurationError } from "@/lib/supabase/errors";
import { resolveStaffActor } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  try {
    if (await resolveStaffActor()) redirect("/admin");
  } catch (error) {
    if (!(error instanceof SupabaseConfigurationError)) throw error;
    return (
      <main className="mx-auto min-h-screen w-full max-w-3xl px-5 py-10">
        <SupabaseSetupNotice />
      </main>
    );
  }
  return <AdminLoginForm />;
}
