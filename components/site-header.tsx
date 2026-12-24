import Link from "next/link";
import { ArrowUpRight, Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCurrentResidentSummary, residentDisplayName } from "@/lib/resident-profile";
import { getServerTranslator } from "@/lib/server-i18n";
import { SettingsPopover } from "@/components/settings-popover";

export async function SiteHeader() {
  const { t } = await getServerTranslator();
  const resident = await getCurrentResidentSummary();
  const residentName = resident ? residentDisplayName(resident) : "";

  return (
    <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur-xl">
      <div className="page-shell flex h-[4.5rem] items-center justify-between gap-5">
        <Link href="/" className="flex min-w-0 items-center gap-3" aria-label={t("Barangay San Rafael I home")}>
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Landmark size={21} strokeWidth={2} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-tight text-slate-950">Barangay San Rafael I</span>
            <span className="block text-[11px] font-medium text-slate-500">{t("Resident services portal")}</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex" aria-label={t("Main navigation")}>
          <Link className="text-sm font-medium text-slate-600 transition hover:text-primary" href="/#services">{t("Services")}</Link>
          <Link className="text-sm font-medium text-slate-600 transition hover:text-primary" href="/#announcements">{t("Announcements")}</Link>
          <Link className="text-sm font-medium text-slate-600 transition hover:text-primary" href="/#about">{t("About")}</Link>
          <Link className="text-sm font-medium text-slate-600 transition hover:text-primary" href="/contact">{t("Contact")}</Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          {resident ? (
            <>
              <span className="hidden max-w-48 truncate text-sm font-medium text-slate-600 xl:inline" title={residentName}>
                {residentName}
              </span>
              <SettingsPopover profileHref="/profile" />
            </>
          ) : (
            <>
              <SettingsPopover showLogout={false} />
              <Link className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-muted hover:text-foreground sm:block" href="/login">{t("Sign in")}</Link>
              <Button size="sm" asChild className="h-10 px-4">
                <Link href="/register">{t("Get started")} <ArrowUpRight size={16} /></Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
