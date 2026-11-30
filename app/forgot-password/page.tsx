import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { PasswordResetForm } from "@/components/password-reset-form";

export default function ForgotPasswordPage() {
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-12 md:py-16">
        <div className="mx-auto max-w-lg">
          <div className="mb-7 text-center">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-emerald-800">Account recovery</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Reset your password</h1>
            <p className="mt-2 text-sm text-slate-600">We’ll email you a one-time code to securely update your password.</p>
          </div>
          <PasswordResetForm />
          <p className="mt-5 text-center text-sm text-slate-600"><Link href="/login" className="font-semibold text-primary hover:underline">Return to sign in</Link></p>
        </div>
      </main>
    </>
  );
}
