"use client";

import { useState } from "react";
import { ArrowLeft, KeyRound, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUiSettings } from "@/components/ui-settings-provider";
import { SettingsPopover } from "@/components/settings-popover";

export function AdminLoginForm() {
  const { t } = useUiSettings();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<1 | 2>(1);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [busy, setBusy] = useState(false);

  async function submitJson(path: string, payload: object) {
    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok) throw new Error(result?.message || "Staff sign-in is unavailable. Try again.");
    return result;
  }

  async function requestCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = await submitJson("/api/admin/auth/request-code", { email });
      setEmail(result.email || email.trim().toLowerCase());
      setStep(2);
      setMessage(result.message);
      setMessageType("success");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not send the security code.");
      setMessageType("error");
    } finally {
      setBusy(false);
    }
  }

  async function verifyLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await submitJson("/api/admin/auth/login", { email, code, password });
      router.replace("/admin");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Staff verification failed.");
      setMessageType("error");
      setBusy(false);
    }
  }

  async function resendCode() {
    setBusy(true);
    setMessage("");
    try {
      const result = await submitJson("/api/admin/auth/request-code", { email });
      setMessage(result.message);
      setMessageType("success");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not resend the security code.");
      setMessageType("error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main
      className="relative flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#1a2530_0%,#2c3e50_100%)] p-4"
      style={{ fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}
    >
      <div className="absolute right-4 top-4"><SettingsPopover showLogout={false} /></div>
      <section className="w-full max-w-[440px] rounded-xl border-t-[6px] border-[#555] bg-white p-7 text-center shadow-[0_12px_35px_rgba(0,0,0,.3)] sm:p-10">
        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-slate-100 text-[#1a2530]">
          {step === 1 ? <ShieldCheck size={23} /> : <KeyRound size={23} />}
        </div>
        <h1 className="text-[1.6rem] font-bold text-[#1a2530]">{t("Secure Admin Login")}</h1>
        <p className="mt-1 text-sm text-slate-500">{t("Barangay San Rafael I Staff Portal")}</p>

        {message && (
          <div
            role="status"
            className={`mt-5 rounded-md border px-3 py-3 text-left text-sm ${
              messageType === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {t(message)}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={requestCode} className="mt-6 space-y-5 text-left">
            <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-600">
              {t("Step 1: Admin email authentication")}
            </span>
            <label className="block text-sm font-semibold text-slate-700" htmlFor="admin-email">
              {t("Registered Admin/Staff Email")} *
              <span className="relative mt-1.5 block">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  autoComplete="email"
                  className="h-11 w-full rounded-md border border-slate-300 pl-10 pr-3 text-sm font-normal outline-none transition focus:border-[#555] focus:ring-2 focus:ring-slate-300"
                  id="admin-email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@barangay.gov.ph"
                  required
                  type="email"
                  value={email}
                />
              </span>
            </label>
            <button
              className="h-12 w-full rounded-md bg-[#555] px-4 text-sm font-bold text-white transition hover:bg-[#424242] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={busy}
              type="submit"
            >
              {busy ? t("Sending security code...") : t("Send Security Verification Code")}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyLogin} className="mt-6 space-y-4 text-left">
            <span className="inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-orange-900">
              {t("Step 2: Verify code and password")}
            </span>
            <p className="text-sm leading-6 text-slate-600">
              {t("A 6-digit security code was sent to")} <strong className="text-[#555]">{email}</strong>.
            </p>
            <label className="block text-sm font-semibold text-slate-700" htmlFor="admin-code">
              {t("6-Digit Verification Code")} *
              <input
                autoComplete="one-time-code"
                className="mt-1.5 h-12 w-full rounded-md border border-slate-300 text-center font-mono text-2xl font-extrabold tracking-[.45em] text-[#555] outline-none focus:border-[#555] focus:ring-2 focus:ring-slate-300"
                id="admin-code"
                inputMode="numeric"
                maxLength={6}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                required
                value={code}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700" htmlFor="admin-password">
              {t("Admin Password")} *
              <input
                autoComplete="current-password"
                className="mt-1.5 h-11 w-full rounded-md border border-slate-300 px-3 text-sm font-normal outline-none focus:border-[#555] focus:ring-2 focus:ring-slate-300"
                id="admin-password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            <button
              className="h-12 w-full rounded-md bg-[#555] px-4 text-sm font-bold text-white transition hover:bg-[#424242] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={busy || code.length !== 6}
              type="submit"
            >
              {busy ? t("Verifying credentials...") : t("Verify Code & Log In")}
            </button>
            <div className="flex justify-between gap-3 text-xs">
              <button className="text-slate-500 underline" onClick={() => { setStep(1); setCode(""); setPassword(""); setMessage(""); }} type="button">
                {t("Change email")}
              </button>
              <button className="font-semibold text-[#555] underline disabled:opacity-50" disabled={busy} onClick={resendCode} type="button">
                {t("Resend security code")}
              </button>
            </div>
          </form>
        )}

        <Link className="mt-7 inline-flex items-center gap-1.5 border-t border-slate-100 pt-4 text-sm font-semibold text-[#555] hover:underline" href="/">
          <ArrowLeft size={15} /> {t("Back to Resident Portal")}
        </Link>
      </section>
    </main>
  );
}
