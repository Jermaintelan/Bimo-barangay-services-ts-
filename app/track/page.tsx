import { SiteHeader } from "@/components/site-header";
import { TrackRequestForm } from "@/components/track-request-form";
import { getServerTranslator } from "@/lib/server-i18n";

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const { reference } = await searchParams;
  const { t } = await getServerTranslator();
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-10 md:py-14">
        <div className="mx-auto max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("Request status")}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t("Track an application")}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{t("Enter your request reference and the email address linked to your resident account.")}</p>
          <TrackRequestForm initialReference={reference || ""} />
        </div>
      </main>
    </>
  );
}
