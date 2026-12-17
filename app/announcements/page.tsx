import { SiteHeader } from "@/components/site-header";
import { Announcements } from "@/components/announcements";

export default function AnnouncementsPage() {
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-10 md:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">From the barangay</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Community announcements</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">Official notices, service updates, and community activities from Barangay San Rafael I.</p>
        </div>
        <Announcements />
      </main>
    </>
  );
}
