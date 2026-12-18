"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, FileImage, LoaderCircle, MailCheck, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { FaceVerification } from "@/components/face-verification";
import { AccountRecoveryNote } from "@/components/account-recovery-note";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useUiSettings } from "@/components/ui-settings-provider";

type RegistrationData = {
  firstName: string;
  lastName: string;
  middleName: string;
  suffix: string;
  birthdate: string;
  birthplace: string;
  gender: string;
  civilStatus: string;
  nationality: string;
  religion: string;
  street: string;
  barangay: string;
  city: string;
  province: string;
  zipCode: string;
  homePhone: string;
  mobilePhone: string;
  idType: string;
  idNumber: string;
  employmentStatus: string;
  occupation: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type IdentityProof = { token: string; descriptor: number[]; score: number } | null;
type StatusMessage = { text: string; kind: "error" | "success" | "info" } | null;

const registrationDraftKey = "bimo-registration-draft-v1";
const registrationDraftLeavingKey = "bimo-registration-draft-leaving";
const registrationDraftChangeEvent = "bimo-registration-draft-change";
let memoryRegistrationDraft = "";

const initialData: RegistrationData = {
  firstName: "",
  lastName: "",
  middleName: "",
  suffix: "",
  birthdate: "",
  birthplace: "",
  gender: "",
  civilStatus: "",
  nationality: "Filipino",
  religion: "",
  street: "",
  barangay: "Barangay San Rafael I",
  city: "San Jose del Monte",
  province: "Bulacan",
  zipCode: "3024",
  homePhone: "",
  mobilePhone: "",
  idType: "",
  idNumber: "",
  employmentStatus: "",
  occupation: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function subscribeToRegistrationDraft(onChange: () => void) {
  window.addEventListener(registrationDraftChangeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(registrationDraftChangeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getRegistrationDraftSnapshot() {
  try {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const leftRegistration = sessionStorage.getItem(registrationDraftLeavingKey) === "1";
    if (leftRegistration) {
      sessionStorage.removeItem(registrationDraftLeavingKey);
      if (navigation?.type && navigation.type !== "reload") {
        memoryRegistrationDraft = "";
        sessionStorage.removeItem(registrationDraftKey);
        return "";
      }
    }
    if (navigation?.type === "back_forward") {
      memoryRegistrationDraft = "";
      sessionStorage.removeItem(registrationDraftKey);
      return "";
    }
    return sessionStorage.getItem(registrationDraftKey) ?? memoryRegistrationDraft;
  } catch {
    return memoryRegistrationDraft;
  }
}

function getServerRegistrationDraftSnapshot() {
  return "";
}

function restoreRegistrationData(snapshot: string): RegistrationData {
  const restored = { ...initialData };
  if (!snapshot) return restored;

  try {
    const saved: unknown = JSON.parse(snapshot);
    if (!isRecord(saved)) return restored;
    for (const key of Object.keys(initialData) as (keyof RegistrationData)[]) {
      if (key === "password" || key === "confirmPassword") continue;
      const value = saved[key];
      if (typeof value === "string") restored[key] = value;
    }
  } catch (error) {
    console.error("Could not restore the saved registration form.", error);
  }
  return restored;
}

function saveRegistrationData(data: RegistrationData) {
  const snapshot = JSON.stringify({ ...data, password: undefined, confirmPassword: undefined });
  memoryRegistrationDraft = snapshot;
  try {
    sessionStorage.setItem(registrationDraftKey, snapshot);
  } catch (error) {
    console.error("Could not save the registration form for this session.", error);
    window.dispatchEvent(new Event(registrationDraftChangeEvent));
    return false;
  }
  window.dispatchEvent(new Event(registrationDraftChangeEvent));
  return true;
}

function clearRegistrationDraft() {
  memoryRegistrationDraft = "";
  try {
    sessionStorage.removeItem(registrationDraftKey);
  } catch (error) {
    console.error("Could not clear the saved registration form.", error);
  }
  window.dispatchEvent(new Event(registrationDraftChangeEvent));
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder,
  autoComplete,
}: {
  label: string;
  name: keyof RegistrationData;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
}) {
  const { t } = useUiSettings();
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-slate-700">{t(label)}{required && <span className="ml-1 text-rose-600" aria-hidden="true">*</span>}</span>
      <Input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder ? t(placeholder) : undefined}
        autoComplete={autoComplete}
      />
    </label>
  );
}

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  required = false,
}: {
  label: string;
  name: keyof RegistrationData;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  options: string[];
  required?: boolean;
}) {
  const { t } = useUiSettings();
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-slate-700">{t(label)}{required && <span className="ml-1 text-rose-600" aria-hidden="true">*</span>}</span>
      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm text-slate-900 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="">{t("Select")} {t(label).toLowerCase()}</option>
        {options.map((option) => <option key={option} value={option}>{t(option)}</option>)}
      </select>
    </label>
  );
}

function fileIsSupported(file: File) {
  return ["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= 5 * 1024 * 1024;
}

export function RegistrationForm() {
  const { t } = useUiSettings();
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const draftSnapshot = useSyncExternalStore(
    subscribeToRegistrationDraft,
    getRegistrationDraftSnapshot,
    getServerRegistrationDraftSnapshot,
  );
  const savedData = useMemo(() => restoreRegistrationData(draftSnapshot), [draftSnapshot]);
  const [credentials, setCredentials] = useState({ password: "", confirmPassword: "" });
  const data = { ...savedData, ...credentials };
  const [frontId, setFrontId] = useState<File | null>(null);
  const [backId, setBackId] = useState<File | null>(null);
  const [identity, setIdentity] = useState<IdentityProof>(null);
  const [identityRevision, setIdentityRevision] = useState(0);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [emailCode, setEmailCode] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<StatusMessage>(null);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timeout = window.setTimeout(() => {
      setResendSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearTimeout(timeout);
  }, [resendSeconds]);

  useEffect(() => {
    function markLeavingRegistration() {
      try {
        sessionStorage.setItem(registrationDraftLeavingKey, "1");
      } catch (error) {
        console.error("Could not track registration navigation.", error);
      }
    }

    function clearWhenRestored(event: PageTransitionEvent) {
      if (!event.persisted) return;
      try {
        if (sessionStorage.getItem(registrationDraftLeavingKey) === "1") {
          sessionStorage.removeItem(registrationDraftLeavingKey);
          clearRegistrationDraft();
        }
      } catch (error) {
        console.error("Could not clear the restored registration form.", error);
      }
    }

    function clearWhenLeavingRegistration(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin || destination.pathname !== "/register") {
        clearRegistrationDraft();
      }
    }

    document.addEventListener("click", clearWhenLeavingRegistration, true);
    window.addEventListener("popstate", clearRegistrationDraft);
    window.addEventListener("pagehide", markLeavingRegistration);
    window.addEventListener("pageshow", clearWhenRestored);
    return () => {
      document.removeEventListener("click", clearWhenLeavingRegistration, true);
      window.removeEventListener("popstate", clearRegistrationDraft);
      window.removeEventListener("pagehide", markLeavingRegistration);
      window.removeEventListener("pageshow", clearWhenRestored);
    };
  }, []);

  function updateField(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name } = event.target;
    let { value } = event.target;
    if (name === "mobilePhone" || name === "homePhone") {
      const digits = value.replace(/\D/g, "").slice(0, 11);
      value = digits.length > 7 ? `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}` :
        digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4)}` : digits;
    }
    setStatus(null);
    if (name === "password" || name === "confirmPassword") {
      setCredentials((current) => ({ ...current, [name]: value }));
    } else if (!saveRegistrationData({ ...data, [name]: value })) {
      setStatus({ kind: "info", text: "Your browser could not save these details. Keep this page open while you complete registration." });
    }
    if (name === "email" && value.trim().toLowerCase() !== data.email.trim().toLowerCase()) {
      setEmailVerified(false);
      setVerifiedEmail("");
      setCodeSent(false);
      setResendSeconds(0);
      setIdentity(null);
      setIdentityRevision((current) => current + 1);
    }
  }

  function updateFile(kind: "front" | "back", file: File | undefined) {
    if (!file) return;
    if (!fileIsSupported(file)) {
      setStatus({ kind: "error", text: "Choose a JPG, PNG, or WebP image up to 5 MB." });
      return;
    }
    if (kind === "front") {
      setFrontId(file);
    } else {
      setBackId(file);
    }
    setIdentity(null);
    setIdentityRevision((current) => current + 1);
    setStatus(null);
  }

  async function sendCode() {
    if (!data.email) {
      setStatus({ kind: "error", text: "Enter your email address first." });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const response = await fetch("/api/email/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email }),
      });
      const result = await response.json().catch(() => null);
      if (response.status === 429 && typeof result?.retryAfterSeconds === "number") {
        setCodeSent(true);
        setResendSeconds(result.retryAfterSeconds);
      }
      if (!response.ok) {
        throw new Error(result?.message || `The code could not be sent (server returned ${response.status}).`);
      }
      if (!result?.message) throw new Error("The server returned an invalid response. Please try again.");
      setCodeSent(true);
      setResendSeconds(120);
      setStatus({ kind: "success", text: result.message });
    } catch (error) {
      setStatus({ kind: "error", text: error instanceof Error ? error.message : "The code could not be sent." });
    } finally {
      setBusy(false);
    }
  }

  async function verifyEmail() {
    if (!/^\d{6}$/.test(emailCode)) {
      setStatus({ kind: "error", text: "Enter the 6-digit code sent to your email." });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const response = await fetch("/api/email/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email, code: emailCode }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(result?.message || `The code could not be verified (server returned ${response.status}).`);
      }
      if (!result?.message) throw new Error("The server returned an invalid response. Please try again.");
      const normalizedEmail = data.email.trim().toLowerCase();
      setEmailVerified(true);
      setVerifiedEmail(normalizedEmail);
      setStatus({ kind: "success", text: result.message });
    } catch (error) {
      setEmailVerified(false);
      setStatus({ kind: "error", text: error instanceof Error ? error.message : "The code could not be verified." });
    } finally {
      setBusy(false);
    }
  }

  function continueToIdentity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    if (!emailVerified || verifiedEmail !== data.email.trim().toLowerCase()) {
      setStatus({ kind: "error", text: "Verify your email address before continuing." });
      return;
    }
    setStatus(null);
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function createAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!frontId || !backId) {
      setStatus({ kind: "error", text: "Upload clear images of both sides of your valid ID." });
      return;
    }
    if (!identity?.token || identity.descriptor.length !== 128) {
      setStatus({ kind: "error", text: "Complete the ID and live camera face verification first." });
      return;
    }
    if (data.password !== data.confirmPassword) {
      setStatus({ kind: "error", text: "Your passwords do not match." });
      return;
    }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/.test(data.password)) {
      setStatus({ kind: "error", text: "Use at least 8 characters with an uppercase letter, a lowercase letter, and a number." });
      return;
    }
    if (!consentAccepted || !agreeTerms) {
      setStatus({ kind: "error", text: "Accept the identity-processing notice and terms to continue." });
      return;
    }

    setBusy(true);
    setStatus(null);
    const form = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (key !== "confirmPassword") form.append(key, value);
    });
    form.append("idFrontImage", frontId);
    form.append("idBackImage", backId);
    form.append("verificationToken", identity.token);
    form.append("faceDescriptor", JSON.stringify(identity.descriptor));
    form.append("identityNoticeAcknowledged", consentAccepted ? "1" : "0");
    form.append("agreeTerms", agreeTerms ? "1" : "0");

    try {
      const response = await fetch("/api/auth/register", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Your account could not be created.");
      clearRegistrationDraft();
      setStatus({ kind: "success", text: result.message });
      window.setTimeout(() => router.push("/login?registered=1"), 900);
    } catch (error) {
      setStatus({ kind: "error", text: error instanceof Error ? error.message : "Your account could not be created." });
    } finally {
      setBusy(false);
    }
  }

  const stepOneClass = "grid gap-5 sm:grid-cols-2";

  return (
    <div>
      <div className="mb-6 grid grid-cols-2 gap-3" aria-label={t("Registration progress")}>
        {[
      { number: 1, title: "Your details", subtitle: "Personal information & email" },
      { number: 2, title: "Secure your account", subtitle: "ID, face check & password" },
        ].map((item) => (
          <div key={item.number} className={`flex items-center gap-3 rounded-xl border p-3 ${step === item.number ? "border-primary/30 bg-white shadow-sm" : step > item.number ? "border-emerald-200 bg-emerald-50/60" : "bg-slate-50"}`}>
            <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ${step > item.number ? "bg-emerald-700 text-white" : step === item.number ? "bg-primary text-white" : "bg-slate-200 text-slate-500"}`}>
              {step > item.number ? <Check size={17} /> : item.number}
            </span>
            <span className="min-w-0"><span className="block text-xs font-bold text-slate-900 sm:text-sm">{t(item.title)}</span><span className="hidden text-[11px] text-slate-500 sm:block">{t(item.subtitle)}</span></span>
          </div>
        ))}
      </div>

      <p className="mb-5 text-xs leading-5 text-slate-500">
        {t("Your details are saved for this tab and restored after a refresh. Passwords, email codes, uploaded IDs, and face checks are not saved. Leaving registration clears the saved details.")}
      </p>

      <AccountRecoveryNote />

      {status && (
        <div role="status" className={`mb-5 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${status.kind === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : status.kind === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-slate-50 text-slate-700"}`}>
          {status.kind === "success" ? <CheckCircle2 className="mt-0.5 shrink-0" size={17} /> : <ShieldCheck className="mt-0.5 shrink-0" size={17} />}
          {t(status.text)}
        </div>
      )}

      {step === 1 ? (
        <form id="registration-step-one" onSubmit={continueToIdentity}>
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="border-b bg-white">
              <CardTitle className="text-lg">{t("Personal information")}</CardTitle>
              <p className="text-sm text-slate-500">{t("Use the same name and details shown on your valid ID.")}</p>
            </CardHeader>
            <CardContent className="space-y-7 p-5 md:p-7">
              <div>
                <h2 className="mb-4 text-sm font-bold text-slate-800">{t("About you")}</h2>
                <div className={stepOneClass}>
                  <Field label="First name" name="firstName" value={data.firstName} onChange={updateField} required autoComplete="given-name" />
                  <Field label="Last name" name="lastName" value={data.lastName} onChange={updateField} required autoComplete="family-name" />
                  <Field label="Middle name" name="middleName" value={data.middleName} onChange={updateField} autoComplete="additional-name" />
                  <Field label="Suffix" name="suffix" value={data.suffix} onChange={updateField} placeholder="Jr., Sr., III" />
                  <Field label="Date of birth" name="birthdate" type="date" value={data.birthdate} onChange={updateField} required />
                  <Field label="Place of birth" name="birthplace" value={data.birthplace} onChange={updateField} placeholder="City / province" />
                  <SelectField label="Gender" name="gender" value={data.gender} onChange={updateField} options={["Female", "Male", "Prefer not to say"]} required />
                  <SelectField label="Civil status" name="civilStatus" value={data.civilStatus} onChange={updateField} options={["Single", "Married", "Widowed", "Separated"]} required />
                  <Field label="Nationality" name="nationality" value={data.nationality} onChange={updateField} required />
                  <Field label="Religion (optional)" name="religion" value={data.religion} onChange={updateField} />
                </div>
              </div>

              <div className="border-t pt-6">
                <h2 className="mb-4 text-sm font-bold text-slate-800">{t("Address & contact")}</h2>
                <div className={stepOneClass}>
                  <div className="sm:col-span-2"><Field label="House number and street" name="street" value={data.street} onChange={updateField} required autoComplete="street-address" /></div>
                  <Field label="Barangay" name="barangay" value={data.barangay} onChange={updateField} required />
                  <Field label="City / municipality" name="city" value={data.city} onChange={updateField} required />
                  <Field label="Province" name="province" value={data.province} onChange={updateField} required />
                  <Field label="ZIP code" name="zipCode" value={data.zipCode} onChange={updateField} />
                  <Field label="Mobile number" name="mobilePhone" type="tel" value={data.mobilePhone} onChange={updateField} placeholder="09XX-XXX-XXXX" required autoComplete="tel-national" />
                  <Field label="Home phone (optional)" name="homePhone" type="tel" value={data.homePhone} onChange={updateField} placeholder="09XX-XXX-XXXX" />
                </div>
              </div>

              <div className="border-t pt-6">
                <h2 className="mb-4 text-sm font-bold text-slate-800">{t("Verify your email")}</h2>
                <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                  <Field label="Email address" name="email" type="email" value={data.email} onChange={updateField} required autoComplete="email" />
                  <Button onClick={sendCode} disabled={busy || emailVerified || resendSeconds > 0} variant="outline" className="sm:min-w-44">
                    {busy ? <LoaderCircle className="animate-spin" size={16} /> : <MailCheck size={16} />}
                    {emailVerified
                      ? t("Email verified")
                      : resendSeconds > 0
                        ? t("Resend in {time}", { time: `${Math.floor(resendSeconds / 60)}:${String(resendSeconds % 60).padStart(2, "0")}` })
                        : codeSent
                          ? t("Resend code")
                          : t("Send code")}
                  </Button>
                </div>
                {!emailVerified && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
                    <Input value={emailCode} onChange={(event) => setEmailCode(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder={t("6-digit verification code")} aria-label={t("Email verification code")} />
                    <Button onClick={verifyEmail} disabled={busy || emailCode.length !== 6} variant="secondary" className="sm:min-w-44">
                      {busy ? <LoaderCircle className="animate-spin" size={16} /> : <CheckCircle2 size={16} />} {t("Verify email")}
                    </Button>
                  </div>
                )}
                {emailVerified && <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-emerald-800"><CheckCircle2 size={16} /> {t("{email} is verified.", { email: verifiedEmail })}</p>}
              </div>
              <div className="flex justify-end border-t pt-5">
                <Button type="submit">{t("Continue to identity check")} <ArrowRight size={17} /></Button>
              </div>
            </CardContent>
          </Card>
        </form>
      ) : (
        <form onSubmit={createAccount} className="space-y-5">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="border-b bg-white">
              <CardTitle className="text-lg">{t("Identity and valid ID")}</CardTitle>
              <p className="text-sm text-slate-500">{t("Upload both sides of one valid ID. The front must clearly show your face.")}</p>
            </CardHeader>
            <CardContent className="space-y-6 p-5 md:p-7">
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField label="ID type" name="idType" value={data.idType} onChange={updateField} options={["Philippine National ID", "Passport", "Driver's License", "UMID", "Voter's ID", "Other government ID"]} required />
                <Field label="ID number" name="idNumber" value={data.idNumber} onChange={updateField} required />
                <SelectField label="Employment status" name="employmentStatus" value={data.employmentStatus} onChange={updateField} options={["unemployed", "student", "employed"]} required />
                {data.employmentStatus === "employed" && <Field label="Occupation" name="occupation" value={data.occupation} onChange={updateField} required />}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { label: "Front of valid ID", file: frontId, kind: "front" as const },
                  { label: "Back of valid ID", file: backId, kind: "back" as const },
                ].map((item) => (
                  <label key={item.kind} className="block cursor-pointer rounded-xl border border-dashed bg-slate-50 p-4 transition hover:border-primary/50 hover:bg-white">
                    <span className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-slate-600 shadow-sm"><FileImage size={19} /></span>
                      <span className="min-w-0"><span className="block text-sm font-semibold text-slate-800">{t(item.label)}</span><span className="block truncate text-xs text-slate-500">{item.file?.name || t("JPG, PNG, or WebP · up to 5 MB")}</span></span>
                    </span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => updateFile(item.kind, event.target.files?.[0])} />
                  </label>
                ))}
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <label className="flex items-start gap-3 text-sm leading-6 text-emerald-950">
                  <input type="checkbox" checked={consentAccepted} onChange={(event) => { setConsentAccepted(event.target.checked); setIdentity(null); }} className="mt-1 size-4 accent-emerald-700" />
                  <span><strong>{t("Identity-processing notice.")}</strong> {t("I consent to the Barangay using my ID images and face descriptor to verify my identity and prevent duplicate resident accounts. Five live camera frames are sent to the configured identity verification service for matching and liveness checks; frames are not retained by that service.")}</span>
                </label>
              </div>
              <FaceVerification
                key={`${data.email.toLowerCase()}:${frontId?.name || ""}:${frontId?.size || 0}:${identityRevision}:${consentAccepted}`}
                email={data.email.trim().toLowerCase()}
                idFront={frontId}
                consentAccepted={consentAccepted}
                onVerified={(token, descriptor, score) => setIdentity(token ? { token, descriptor, score } : null)}
              />
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="border-b bg-white">
              <CardTitle className="text-lg">{t("Secure your account")}</CardTitle>
              <p className="text-sm text-slate-500">{t("Your password is securely managed by Supabase Auth.")}</p>
            </CardHeader>
            <CardContent className="space-y-5 p-5 md:p-7">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Password" name="password" type="password" value={data.password} onChange={updateField} required autoComplete="new-password" />
                <Field label="Confirm password" name="confirmPassword" type="password" value={data.confirmPassword} onChange={updateField} required autoComplete="new-password" />
              </div>
              <p className="text-xs text-slate-500">{t("Use at least 8 characters, including an uppercase letter, a lowercase letter, and a number.")}</p>
              <label className="flex items-start gap-3 text-sm leading-6 text-slate-700">
                <input type="checkbox" checked={agreeTerms} onChange={(event) => setAgreeTerms(event.target.checked)} className="mt-1 size-4 accent-primary" />
                <span>{t("I confirm that the information provided is accurate and agree to the Barangay portal's terms of service and privacy notice.")}</span>
              </label>
              <div className="flex flex-col-reverse justify-between gap-3 border-t pt-5 sm:flex-row">
                <Button type="button" variant="outline" onClick={() => { setStep(1); setStatus(null); }}><ArrowLeft size={17} /> {t("Back to details")}</Button>
                <Button type="submit" disabled={busy || !identity?.token || !emailVerified || !consentAccepted || !agreeTerms}>
                  {busy ? <><LoaderCircle className="animate-spin" size={17} /> {t("Creating account…")}</> : <><ShieldCheck size={17} /> {t("Create resident account")}</>}
                </Button>
              </div>
              <p className="text-center text-sm text-slate-500">{t("Already have an account?")} <Link href="/login" className="font-semibold text-primary hover:underline">{t("Sign in")}</Link></p>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
