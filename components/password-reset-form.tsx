"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, LoaderCircle, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useUiSettings } from "@/components/ui-settings-provider";
import { AccountRecoveryNote } from "@/components/account-recovery-note";

export function PasswordResetForm() {
  const { t } = useUiSettings();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch("/api/auth/password-reset/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "The reset code could not be sent.");
      setCodeSent(true);
      setMessage(result.message);
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "The reset code could not be sent.");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirmPassword) {
      setIsError(true);
      setMessage("The passwords do not match.");
      return;
    }
    setBusy(true);
    setMessage("");
    setIsError(false);
    try {
      const response = await fetch("/api/auth/password-reset/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Your password could not be changed.");
      setMessage(result.message);
      window.setTimeout(() => router.push("/login"), 1100);
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : "Your password could not be changed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="border-slate-200 shadow-soft">
      <CardContent className="p-6 sm:p-8">
        {message && <p role="status" className={`mb-5 rounded-lg border px-3 py-2.5 text-sm ${isError ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{t(message)}</p>}
        {!codeSent ? (
          <form onSubmit={sendCode} className="space-y-5">
            <label className="block space-y-1.5"><span className="text-sm font-medium text-slate-700">{t("Resident email address")}</span><Input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <Button type="submit" className="w-full" disabled={busy}>{busy ? <><LoaderCircle className="animate-spin" size={17} /> {t("Sending…")}</> : <><MailCheck size={17} /> {t("Send reset code")}</>}</Button>
          </form>
        ) : (
          <form onSubmit={resetPassword} className="space-y-5">
            <label className="block space-y-1.5"><span className="text-sm font-medium text-slate-700">{t("6-digit reset code")}</span><Input required inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} /></label>
            <label className="block space-y-1.5"><span className="text-sm font-medium text-slate-700">{t("New password")}</span><Input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            <label className="block space-y-1.5"><span className="text-sm font-medium text-slate-700">{t("Confirm new password")}</span><Input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
            <p className="text-xs text-slate-500">{t("At least 8 characters with an uppercase letter, a lowercase letter, and a number.")}</p>
            <Button type="submit" className="w-full" disabled={busy || code.length !== 6}>{busy ? <><LoaderCircle className="animate-spin" size={17} /> {t("Updating…")}</> : <><CheckCircle2 size={17} /> {t("Reset password")}</>}</Button>
          </form>
        )}
        <AccountRecoveryNote />
      </CardContent>
    </Card>
  );
}
