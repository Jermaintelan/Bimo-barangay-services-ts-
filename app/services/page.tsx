import { SiteHeader } from "@/components/site-header";
import { ServiceCatalog } from "@/components/service-catalog";
import { getServerTranslator } from "@/lib/server-i18n";

export default async function ServicesPage() {
  const { t } = await getServerTranslator();
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-10 md:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("Resident services")}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t("Documents and certifications")}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{t("Explore available documents, requirements, processing times, and fees before you start an application.")}</p>
        </div>
        <ServiceCatalog />
      </main>
    </>
  );
}
