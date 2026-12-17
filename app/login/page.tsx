import { SiteHeader } from "@/components/site-header";
import { LoginForm } from "@/components/login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;
  return (
    <>
      <SiteHeader />
      <main className="page-shell py-12 md:py-16">
        <div className="mx-auto max-w-lg">
          <div className="mb-7 text-center">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-neutral-600">Resident portal</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Welcome back</h1>
            <p className="mt-2 text-sm text-slate-600">Sign in to manage your barangay services.</p>
          </div>
          <LoginForm registered={registered === "1"} />
        </div>
      </main>
    </>
  );
}
