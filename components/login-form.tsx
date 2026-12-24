"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, KeyRound, LoaderCircle, MailCheck, ShieldCheck } from "lucide-react";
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
  const [code, setCode] = useState("");
  const [requiresSecondFactor, setRequiresSecondFactor] = useState(false);
  const [emailHint, setEmailHint] = useState("");
  const [resendSeconds, setResendSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(registered ? "Your account is ready. Sign in to continue." : "");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (!requiresSecondFactor || resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [requiresSecondFactor, resendSeconds]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch(requiresSecondFactor ? "/api/auth/login/verify" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requiresSecondFactor ? { email, password, code } : { email, password }),
      });
      const result = await response.json();
      if (!requiresSecondFactor && result.mfaRequired) {
        setRequiresSecondFactor(true);
        setEmailHint(typeof result.emailHint === "string" ? result.emailHint : email);
        setResendSeconds(typeof result.retryAfterSeconds === "number" ? result.retryAfterSeconds : 120);
        setMessage(result.message || "A sign-in code has been sent to your registered email.");
        setIsError(false);
        return;
      }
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

  async function resendCode() {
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
      if (typeof result.retryAfterSeconds === "number") setResendSeconds(result.retryAfterSeconds);
      if (!response.ok && response.status !== 429) throw new Error(result.message || "A new sign-in code could not be sent.");
      setMessage(result.message || "A sign-in code has been sent.");
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "A new sign-in code could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  function useDifferentAccount() {
    setRequiresSecondFactor(false);
    setEmailHint("");
    setCode("");
    setPassword("");
    setResendSeconds(0);
    setMessage("");
    setIsError(false);
  }

  return (
    <Card className="border-slate-200 shadow-soft">
      <CardContent className="p-6 sm:p-8">
        {message && (
          <p role={isError ? "alert" : "status"} className={`mb-5 rounded-lg border px-3 py-2.5 text-sm ${isError ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
            {t(message)}
          </p>
        )}
        <form onSubmit={submit} className="space-y-5">
          {requiresSecondFactor ? (
            <section className="space-y-5" aria-labelledby="email-code-title">
              <div className="rounded-xl border border-primary/15 bg-primary/[0.04] p-4 sm:p-5">
                <span className="mb-3 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><MailCheck size={21} /></span>
                <h2 id="email-code-title" className="text-base font-bold text-slate-950">{t("Verify it’s you")}</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {t("Enter the 6-digit sign-in code sent to")} <span className="font-semibold text-slate-800">{emailHint}</span>.
                </p>
              </div>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-slate-700">{t("Email verification code")}</span>
                <Input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  className="h-12 text-center font-mono text-lg tracking-[0.45em]"
                />
              </label>
              <Button type="submit" className="w-full" disabled={busy || code.length !== 6}>
                {busy ? <><LoaderCircle className="animate-spin" size={17} /> {t("Verifying code…")}</> : <><KeyRound size={17} /> {t("Verify and sign in")}</>}
              </Button>
              <div className="flex flex-col items-center justify-between gap-2 text-sm sm:flex-row">
                <Button type="button" variant="link" className="h-auto p-0" disabled={busy || resendSeconds > 0} onClick={() => void resendCode()}>
                  {resendSeconds > 0 ? t("Resend code in {seconds}s", { seconds: resendSeconds }) : t("Resend code")}
                </Button>
                <Button type="button" variant="ghost" className="h-auto p-0 text-muted-foreground" disabled={busy} onClick={useDifferentAccount}>
                  <ArrowLeft size={15} /> {t("Use a different account")}
                </Button>
              </div>
            </section>
          ) : (
            <>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-slate-700">{t("Email address")}</span>
                <Input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
              </label>
              <label className="block space-y-1.5">
                <span className="flex items-center justify-between text-sm font-medium text-slate-700"><span>{t("Password")}</span><Link href="/forgot-password" className="text-xs font-semibold text-primary hover:underline">{t("Forgot password?")}</Link></span>
                <Input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
              </label>
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? <><LoaderCircle className="animate-spin" size={17} /> {t("Signing in…")}</> : <>{t("Continue securely")} <ArrowRight size={17} /></>}
              </Button>
            </>
          )}
        </form>
        <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-slate-500"><ShieldCheck size={15} /> {t(requiresSecondFactor ? "Your one-time code is valid for 10 minutes." : "After your password, we’ll verify your sign-in with a code sent to your email.")}</p>
        {!requiresSecondFactor && (
          <>
            <p className="mt-5 text-center text-sm text-slate-600">{t("New to the resident portal?")} <Link href="/register" className="font-semibold text-primary hover:underline">{t("Create an account")}</Link></p>
            <AccountRecoveryNote />
          </>
        )}
      </CardContent>
    </Card>
  );
}
