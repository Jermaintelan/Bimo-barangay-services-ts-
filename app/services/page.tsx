import { SiteHeader } from "@/components/site-header";
import { ServiceCatalog } from "@/components/service-catalog";

export default function ServicesPage() {
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-10 md:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[.15em] text-emerald-800">Resident services</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Documents and certifications</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">Explore available documents, requirements, processing times, and fees before you start an application.</p>
        </div>
        <ServiceCatalog />
      </main>
    </>
  );
}
