import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Clock3, FilePlus2, FileText, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";
import { SupabaseConfigurationError } from "@/lib/supabase/errors";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getServerTranslator } from "@/lib/server-i18n";

export const dynamic = "force-dynamic";

const statusClass: Record<string, string> = {
  pending_payment: "bg-blue-50 text-blue-800",
  pending: "bg-amber-50 text-amber-800",
  processing: "bg-blue-50 text-blue-800",
  ready_for_pickup: "bg-emerald-50 text-emerald-800",
  picked_up: "bg-slate-100 text-slate-700",
  completed: "bg-slate-100 text-slate-700",
  rejected: "bg-rose-50 text-rose-800",
  cancelled: "bg-slate-100 text-slate-700",
};

function readableStatus(status: string, t: (text: string) => string) {
  const label = status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  return t(label);
}

export default async function DashboardPage() {
  const { t, locale } = await getServerTranslator();
  let supabase;
  try {
    supabase = await createSupabaseServer();
  } catch (error) {
    if (!(error instanceof SupabaseConfigurationError)) throw error;
    return <><SiteHeader /><main className="page-shell py-10"><SupabaseSetupNotice /></main></>;
  }
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) redirect("/login");

  const [{ data: profile, error: profileError }, { data: requests, error: requestError }] = await Promise.all([
    supabase.from("resident_profiles").select("first_name, last_name, status, identity_verification_status").eq("id", authData.user.id).maybeSingle(),
    supabase.from("document_requests").select("reference_no, doc_type, purpose, status, created_at, fee_amount").eq("user_id", authData.user.id).order("created_at", { ascending: false }).limit(5),
  ]);
  if (profileError || requestError) {
    console.error("Could not load the resident dashboard.", { profileError, requestError });
  }
  if (!profile) redirect("/login");

  return (
    <>
      <SiteHeader />
      <main className="page-shell py-10 md:py-14">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("Resident portal")}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{t("Good day, {name}", { name: profile.first_name })}</h1>
            <p className="mt-2 text-sm text-slate-600">{t("View your barangay service requests and account status.")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild><Link href="/services"><FilePlus2 size={17} /> {t("Request a document")}</Link></Button>
          </div>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-3">
          <Card className="border-slate-200">
            <CardContent className="flex items-center gap-4 p-5">
              <span className="grid size-11 place-items-center rounded-xl bg-neutral-100 text-neutral-800"><FileText size={20} /></span>
              <div><p className="text-xs text-slate-500">{t("Document requests")}</p><p className="mt-1 text-xl font-bold text-slate-950">{requestError ? "—" : requests?.length ?? 0}</p></div>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardContent className="flex items-center gap-4 p-5">
              <span className="grid size-11 place-items-center rounded-xl bg-neutral-100 text-neutral-800"><ShieldCheck size={20} /></span>
              <div><p className="text-xs text-slate-500">{t("Identity verification")}</p><p className="mt-1 text-sm font-bold text-slate-950">{readableStatus(profile.identity_verification_status, t)}</p></div>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardContent className="flex items-center gap-4 p-5">
              <span className="grid size-11 place-items-center rounded-xl bg-neutral-100 text-neutral-800"><Clock3 size={20} /></span>
              <div><p className="text-xs text-slate-500">{t("Account status")}</p><p className="mt-1 text-sm font-bold text-slate-950">{readableStatus(profile.status, t)}</p></div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-7 border-slate-200">
          <CardHeader className="flex-row items-center justify-between border-b">
            <div><CardTitle className="text-lg">{t("Recent requests")}</CardTitle><p className="mt-1 text-sm text-slate-500">{t("The latest updates on your document applications.")}</p></div>
            <Button variant="outline" size="sm" asChild><Link href="/track">{t("Track a request")} <ArrowRight size={15} /></Link></Button>
          </CardHeader>
          <CardContent className="p-0">
            {requestError ? (
              <p role="status" className="p-5 text-sm text-rose-700">{t("Your request history could not be loaded. Refresh the page to try again.")}</p>
            ) : !requests?.length ? (
              <div className="p-8 text-center"><p className="text-sm font-semibold text-slate-800">{t("No document requests yet")}</p><p className="mt-1 text-sm text-slate-500">{t("Start an application whenever you are ready.")}</p><Button asChild className="mt-4"><Link href="/services">{t("Browse services")}</Link></Button></div>
            ) : (
              <div className="divide-y">
                {requests.map((item) => (
                  <div key={item.reference_no} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{item.doc_type}</p>
                      <p className="mt-1 truncate text-xs text-slate-500">{item.reference_no} · {item.purpose}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500">{new Intl.DateTimeFormat(locale === "fil" ? "fil-PH" : "en-PH", { dateStyle: "medium" }).format(new Date(item.created_at))}</span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass[item.status] || "bg-slate-100 text-slate-700"}`}>{readableStatus(item.status, t)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
