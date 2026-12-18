import { SiteHeader } from "@/components/site-header";
import { Announcements } from "@/components/announcements";
import { getServerTranslator } from "@/lib/server-i18n";

export default async function AnnouncementsPage() {
  const { t } = await getServerTranslator();
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-10 md:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("From the barangay")}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t("Community announcements")}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{t("Official notices, service updates, and community activities from Barangay San Rafael I.")}</p>
        </div>
        <Announcements />
      </main>
    </>
  );
}
