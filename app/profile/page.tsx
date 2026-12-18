import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { ResidentProfileForm, type ResidentProfileValues } from "@/components/resident-profile-form";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";
import { SupabaseConfigurationError } from "@/lib/supabase/errors";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/server-i18n";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { t } = await getServerTranslator();
  let supabase;
  try {
    supabase = await createSupabaseServer();
  } catch (error) {
    if (!(error instanceof SupabaseConfigurationError)) throw error;
    return <><SiteHeader /><main className="page-shell py-10"><SupabaseSetupNotice /></main></>;
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) {
    console.error("Could not verify the resident profile session.", authError);
    redirect("/login");
  }
  if (!authData.user) redirect("/login");

  const { data: profile, error: profileError } = await supabase
    .from("resident_profiles")
    .select("first_name, middle_name, last_name, suffix, birthplace, gender, civil_status, nationality, religion, street_address, barangay, city, province, zip_code, home_phone, mobile_phone, employment_status, occupation")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Could not load the resident profile for editing.", profileError);
  }
  if (!profile && !profileError) redirect("/dashboard");

  const initialProfile: ResidentProfileValues | null = profile ? {
    firstName: profile.first_name,
    middleName: profile.middle_name || "",
    lastName: profile.last_name,
    suffix: profile.suffix || "",
    birthplace: profile.birthplace || "",
    gender: profile.gender,
    civilStatus: profile.civil_status,
    nationality: profile.nationality,
    religion: profile.religion || "",
    streetAddress: profile.street_address,
    barangay: profile.barangay,
    city: profile.city,
    province: profile.province,
    zipCode: profile.zip_code || "",
    homePhone: profile.home_phone || "",
    mobilePhone: profile.mobile_phone,
    employmentStatus: profile.employment_status,
    occupation: profile.occupation || "",
  } : null;

  return (
    <>
      <SiteHeader />
      <main className="page-shell min-h-[calc(100vh-7rem)] py-10 md:py-14">
        <div className="mx-auto max-w-4xl">
          <div className="mb-7">
            <Button asChild variant="ghost" size="sm" className="-ml-3 mb-4 text-slate-600">
              <Link href="/dashboard"><ArrowLeft size={16} /> {t("Resident dashboard")}</Link>
            </Button>
            <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("Resident account")}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t("Your profile")}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              {t("Keep your contact and personal information up to date so the barangay can assist you with your service requests.")}
            </p>
          </div>

          <Card className="mb-5 border-slate-200 bg-slate-50">
            <CardContent className="flex items-start gap-3 p-4 text-sm leading-6 text-slate-700">
              <LockKeyhole className="mt-0.5 shrink-0 text-slate-500" size={18} />
              <p>{t("Your login email, birth date, identification details, and verification records are protected and cannot be changed from this form.")}</p>
            </CardContent>
          </Card>

          {profileError || !initialProfile ? (
            <Card className="border-rose-200 bg-rose-50">
              <CardContent className="p-5 text-sm text-rose-800">
                {t("Your resident profile could not be loaded. Please refresh the page or try again later.")}
              </CardContent>
            </Card>
          ) : (
            <ResidentProfileForm email={authData.user.email || ""} initialProfile={initialProfile} />
          )}
        </div>
      </main>
    </>
  );
}
