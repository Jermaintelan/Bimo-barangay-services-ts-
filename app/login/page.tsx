import { SiteHeader } from "@/components/site-header";
import { LoginForm } from "@/components/login-form";
import { getServerTranslator } from "@/lib/server-i18n";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;
  const { t } = await getServerTranslator();
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-12 md:py-16">
        <div className="mx-auto max-w-lg">
          <div className="mb-7 text-center">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("Resident portal")}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{t("Welcome back")}</h1>
            <p className="mt-2 text-sm text-slate-600">{t("Sign in to manage your barangay services.")}</p>
          </div>
          <LoginForm registered={registered === "1"} />
        </div>
      </main>
    </>
  );
}
