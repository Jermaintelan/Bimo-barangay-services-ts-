import { SiteHeader } from "@/components/site-header";
import { RegistrationForm } from "@/components/registration-form";
import { getServerTranslator } from "@/lib/server-i18n";

export default async function RegisterPage() {
  const { t } = await getServerTranslator();
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-10 md:py-14">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("Resident account")}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{t("Create your account")}</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {t("Enter your details, verify your email, and complete a secure ID and live-camera check to access online services.")}
            </p>
          </div>
          <RegistrationForm />
        </div>
      </main>
    </>
  );
}
