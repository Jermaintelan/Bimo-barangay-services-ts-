import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { PasswordResetForm } from "@/components/password-reset-form";
import { getServerTranslator } from "@/lib/server-i18n";

export default async function ForgotPasswordPage() {
  const { t } = await getServerTranslator();
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-12 md:py-16">
        <div className="mx-auto max-w-lg">
          <div className="mb-7 text-center">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">{t("Account recovery")}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{t("Reset your password")}</h1>
            <p className="mt-2 text-sm text-slate-600">{t("We’ll email you a one-time code to securely update your password.")}</p>
          </div>
          <PasswordResetForm />
          <p className="mt-5 text-center text-sm text-slate-600"><Link href="/login" className="font-semibold text-primary hover:underline">{t("Return to sign in")}</Link></p>
        </div>
      </main>
    </>
  );
}
