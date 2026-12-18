"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useUiSettings } from "@/components/ui-settings-provider";
import { AccountRecoveryNote } from "@/components/account-recovery-note";

export function LoginForm({ registered }: { registered: boolean }) {
  const { t } = useUiSettings();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(registered ? "Your account is ready. Sign in to continue." : "");
  const [isError, setIsError] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Sign in failed.");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="border-slate-200 shadow-soft">
      <CardContent className="p-6 sm:p-8">
        {message && (
          <p role="status" className={`mb-5 rounded-lg border px-3 py-2.5 text-sm ${isError ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
            {t(message)}
          </p>
        )}
        <form onSubmit={submit} className="space-y-5">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">{t("Email address")}</span>
            <Input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="block space-y-1.5">
            <span className="flex items-center justify-between text-sm font-medium text-slate-700"><span>{t("Password")}</span><Link href="/forgot-password" className="text-xs font-semibold text-primary hover:underline">{t("Forgot password?")}</Link></span>
            <Input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? <><LoaderCircle className="animate-spin" size={17} /> {t("Signing in…")}</> : <>{t("Sign in")} <ArrowRight size={17} /></>}
          </Button>
        </form>
        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500"><ShieldCheck size={15} /> {t("Sign-in is securely managed by Supabase.")}</p>
        <p className="mt-5 text-center text-sm text-slate-600">{t("New to the resident portal?")} <Link href="/register" className="font-semibold text-primary hover:underline">{t("Create an account")}</Link></p>
        <AccountRecoveryNote />
      </CardContent>
    </Card>
  );
}
