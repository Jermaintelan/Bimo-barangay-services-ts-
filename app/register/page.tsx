import { SiteHeader } from "@/components/site-header";
import { RegistrationForm } from "@/components/registration-form";

export default function RegisterPage() {
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-10 md:py-14">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-emerald-800">Resident account</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Create your account</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Enter your details, verify your email, and complete a secure ID and live-camera check to access online services.
            </p>
          </div>
          <RegistrationForm />
        </div>
      </main>
    </>
  );
}
