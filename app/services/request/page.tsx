import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { DocumentRequestForm } from "@/components/document-request-form";
import { createSupabaseServer } from "@/lib/supabase/server";
import { SupabaseConfigurationError } from "@/lib/supabase/errors";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";
import { getServerTranslator } from "@/lib/server-i18n";

export const dynamic = "force-dynamic";

export default async function DocumentRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ document?: string; payment?: string; reference?: string }>;
}) {
  const { t } = await getServerTranslator();
  let supabase;
  try {
    supabase = await createSupabaseServer();
  } catch (error) {
    if (!(error instanceof SupabaseConfigurationError)) throw error;
    return (
      <>
        <SiteHeader />
        <main className="page-shell py-10"><SupabaseSetupNotice /></main>
      </>
    );
  }
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login");
  const { document, payment, reference } = await searchParams;

  return (
    <>
      <SiteHeader />
      <main className="page-shell py-10 md:py-14">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("Online application")}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t("Request a document")}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{t("Select the service you need and verify your identity with the ID on your resident account.")}</p>
          <DocumentRequestForm
            email={data.user.email || ""}
            initialDocument={document || ""}
            paymentResult={payment || ""}
            paymentReference={reference || ""}
          />
        </div>
      </main>
    </>
  );
}
