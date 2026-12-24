"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, CheckCircle2, CreditCard, FileText, LoaderCircle, LockKeyhole, ShieldCheck, Smartphone } from "lucide-react";
import { FaceVerification } from "@/components/face-verification";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUiSettings } from "@/components/ui-settings-provider";

interface DocumentService {
  id: number;
  code: string;
  name: string;
  category: string;
  fee_amount: number;
  is_free: boolean;
  processing_time: string;
  requirements: string[];
}

export function DocumentRequestForm({
  email,
  initialDocument,
  paymentResult = "",
  paymentReference = "",
}: {
  email: string;
  initialDocument: string;
  paymentResult?: string;
  paymentReference?: string;
}) {
  const { t } = useUiSettings();
  const [services, setServices] = useState<DocumentService[]>([]);
  const [serviceCode, setServiceCode] = useState(initialDocument);
  const [purpose, setPurpose] = useState("");
  const [copies, setCopies] = useState(1);
  const [notes, setNotes] = useState("");
  const [registeredId, setRegisteredId] = useState<File | null>(null);
  const [verificationToken, setVerificationToken] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(
    paymentResult === "cancelled"
      ? "Payment was not completed. Your request was not submitted. Complete the identity check and try again."
      : paymentResult === "success"
        ? "Xendit is confirming your payment. Your request will be submitted after payment is verified."
        : "",
  );
  const [error, setError] = useState(paymentResult === "cancelled");
  const [referenceNo, setReferenceNo] = useState("");
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"GCASH" | "PAYMAYA">("GCASH");
  const [paymentReturnReference] = useState(paymentResult === "success" ? paymentReference : "");
  const [paymentCheckBusy, setPaymentCheckBusy] = useState(paymentResult === "success");
  const service = services.find((item) => item.code === serviceCode);

  useEffect(() => {
    if (paymentResult !== "success" || !paymentReference) return;

    let active = true;
    let attempts = 0;
    async function checkPayment() {
      try {
        const response = await fetch(`/api/requests/payment-status?reference=${encodeURIComponent(paymentReference)}`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Payment status could not be checked.");
        if (!active) return;
        if (result.paymentStatus === "paid") {
          setReferenceNo(result.referenceNo);
          setMessage("Your payment was confirmed and your document request has been submitted.");
          setPaymentCheckBusy(false);
          return;
        }
        attempts += 1;
        if (attempts < 8) {
          window.setTimeout(checkPayment, 2000);
        } else {
          setPaymentCheckBusy(false);
          setError(false);
          setMessage("Your payment is processing. Use the tracking reference below to check for confirmation shortly.");
        }
      } catch (reason) {
        if (!active) return;
        setPaymentCheckBusy(false);
        setError(true);
        setMessage(reason instanceof Error ? reason.message : "Payment status could not be checked.");
      }
    }
    void checkPayment();
    return () => { active = false; };
  }, [paymentReference, paymentResult]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/services").then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Document services could not be loaded.");
        return result.services as DocumentService[];
      }),
      fetch("/api/profile/registered-id").then(async (response) => {
        if (!response.ok) {
          const result = await response.json();
          throw new Error(result.message || "Your registered ID could not be loaded.");
        }
        const blob = await response.blob();
        return new File([blob], `registered-id.${blob.type.split("/")[1] || "jpg"}`, { type: blob.type });
      }),
    ]).then(([loadedServices, id]) => {
      if (!active) return;
      setServices(loadedServices);
      setRegisteredId(id);
      setLoading(false);
    }).catch((reason: unknown) => {
      if (!active) return;
      setError(true);
      setMessage(reason instanceof Error ? reason.message : "The request form could not be loaded.");
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  async function createRequest(method?: "GCASH" | "PAYMAYA") {
    if (!verificationToken) {
      setError(true);
      setMessage("Complete the registered-ID face verification before submitting.");
      return;
    }
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentCode: serviceCode, purpose, copies, notes, verificationToken, ...(method ? { paymentMethod: method } : {}) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "The request could not be submitted.");
      if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl);
        return;
      }
      setReferenceNo(result.referenceNo);
      setMessage(result.message);
    } catch (reason) {
      setError(true);
      setMessage(reason instanceof Error ? reason.message : "The request could not be submitted.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!verificationToken) {
      setError(true);
      setMessage("Complete the registered-ID face verification before submitting.");
      return;
    }
    if (service && !service.is_free && Number(service.fee_amount) > 0) {
      setPaymentDialogOpen(true);
      return;
    }
    void createRequest();
  }

  if (loading) return <div className="mt-8 flex items-center justify-center gap-2 rounded-xl border bg-white py-12 text-sm text-slate-600"><LoaderCircle className="animate-spin" size={18} /> {t("Preparing your secure request…")}</div>;

  if (paymentReturnReference && !referenceNo) {
    return (
      <Card className="mt-8 border-slate-200 shadow-sm">
        <CardContent className="p-7 text-center sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-blue-50 text-blue-700">
            {paymentCheckBusy ? <LoaderCircle className="animate-spin" size={25} /> : <CreditCard size={25} />}
          </span>
          <h2 className="mt-4 text-xl font-bold text-slate-950">{t(paymentCheckBusy ? "Confirming your payment" : "Payment is processing")}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{t(message || "Xendit is confirming your payment. Your request will be submitted after payment is verified.")}</p>
          <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">{t("Your tracking reference")}</p>
          <p className="mt-1 font-mono text-xl font-bold tracking-wider text-primary">{paymentReturnReference}</p>
          {!paymentCheckBusy && <Button className="mt-6" variant="outline" asChild><Link href={`/track?reference=${encodeURIComponent(paymentReturnReference)}`}>{t("Track this request")}</Link></Button>}
        </CardContent>
      </Card>
    );
  }

  if (referenceNo) {
    return (
      <Card className="mt-8 border-emerald-200 shadow-sm">
        <CardContent className="p-7 text-center sm:p-10">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-100 text-emerald-800"><CheckCircle2 size={26} /></span>
          <h2 className="mt-4 text-xl font-bold text-slate-950">{t("Request submitted")}</h2>
          <p className="mt-2 text-sm text-slate-600">{t(message)}</p>
          <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">{t("Your tracking reference")}</p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-primary">{referenceNo}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild><Link href={`/track?reference=${encodeURIComponent(referenceNo)}`}>{t("Track this request")}</Link></Button>
            <Button variant="outline" asChild><Link href="/dashboard">{t("Go to dashboard")}</Link></Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-5">
      {message && <p role="status" className={`rounded-xl border px-4 py-3 text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{t(message)}</p>}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-white">
          <CardTitle className="flex items-center gap-2 text-lg"><FileText size={19} className="text-primary" /> {t("Request details")}</CardTitle>
          <p className="text-sm text-slate-500">{t("Your account email")}: {email}</p>
        </CardHeader>
        <CardContent className="space-y-5 p-5 md:p-7">
          {error && !services.length ? <p className="text-sm text-rose-700">{t("The request form could not be loaded. Please return to the service list and retry.")}</p> : (
            <>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-slate-700">{t("Document")}</span>
                <select required value={serviceCode} onChange={(event) => { setServiceCode(event.target.value); setVerificationToken(""); }} className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <option value="">{t("Select a document")}</option>
                  {services.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
                </select>
              </label>
              {service && (
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex flex-wrap justify-between gap-2 text-sm">
                    <span className="font-semibold text-slate-800">{service.category}</span>
                    <span className="font-bold text-slate-900">{service.is_free || Number(service.fee_amount) <= 0 ? t("Free") : `₱${Number(service.fee_amount).toFixed(2)} ${t("per copy")}`}</span>
                  </div>
                  <ul className="mt-3 space-y-1 text-xs leading-5 text-slate-600">{service.requirements.map((item) => <li key={item}>• {item}</li>)}</ul>
                </div>
              )}
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-slate-700">{t("Purpose")}</span>
                <Input value={purpose} onChange={(event) => setPurpose(event.target.value)} minLength={3} maxLength={255} required placeholder="e.g. Local employment, school enrollment" />
              </label>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-slate-700">{t("Number of copies")}</span>
                  <Input type="number" min={1} max={20} value={copies} onChange={(event) => setCopies(Number(event.target.value))} required />
                </label>
                <div className="flex items-end pb-3 text-sm text-slate-600">{t("Estimated fee")}: <strong className="ml-1 text-slate-950">{service ? service.is_free || Number(service.fee_amount) <= 0 ? t("Free") : `₱${(Number(service.fee_amount) * copies).toFixed(2)}` : "—"}</strong></div>
              </div>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-slate-700">{t("Additional notes (optional)")}</span>
                <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={1000} placeholder={t("Share any details that may help process your request.")} />
              </label>
            </>
          )}
        </CardContent>
      </Card>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
        <label className="flex items-start gap-3 text-sm leading-6 text-emerald-950">
          <input type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); setVerificationToken(""); }} className="mt-1 size-4 accent-emerald-700" />
          <span><strong>{t("Identity check.")}</strong> {t("I consent to the barangay using the ID on my resident account and a temporary live camera check to confirm this request is mine.")}</span>
        </label>
      </div>
      {registeredId && (
        <FaceVerification
          key={String(consent)}
          email={email}
          idFront={registeredId}
          context="document_request"
          consentAccepted={consent}
          onVerified={(token) => setVerificationToken(token)}
        />
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={busy || !verificationToken || !service}>
          {busy ? <><LoaderCircle className="animate-spin" size={17} /> {t("Submitting…")}</> : service && !service.is_free && Number(service.fee_amount) > 0 ? <><CreditCard size={17} /> {t("Review payment & submit")}</> : <><ShieldCheck size={17} /> {t("Submit secure request")}</>}
        </Button>
      </div>
      <Dialog open={paymentDialogOpen} onOpenChange={(open) => { if (!busy) setPaymentDialogOpen(open); }}>
        <DialogContent>
          <DialogHeader>
            <span className="mb-1 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><LockKeyhole size={21} /></span>
            <DialogTitle>{t("Secure your document request")}</DialogTitle>
            <DialogDescription>{t("Choose a payment method. You’ll be securely redirected to Xendit to complete payment before your request is submitted.")}</DialogDescription>
          </DialogHeader>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-sm font-semibold text-slate-900">{service?.name}</p><p className="mt-1 text-xs text-slate-500">{copies} {t(copies === 1 ? "copy" : "copies")}</p></div>
              <p className="text-lg font-bold text-slate-950">₱{(Number(service?.fee_amount || 0) * copies).toFixed(2)}</p>
            </div>
          </div>

          <fieldset className="space-y-3">
            <legend className="mb-2 text-sm font-semibold text-slate-800">{t("Select payment method")}</legend>
            {[
              { id: "GCASH" as const, label: "GCash", detail: "Pay using your GCash wallet", mark: "G" },
              { id: "PAYMAYA" as const, label: "Maya", detail: "Pay using Maya wallet", mark: "M" },
            ].map((method) => (
              <label key={method.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${paymentMethod === method.id ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-slate-200 hover:border-slate-300"}`}>
                <input className="sr-only" type="radio" name="payment-method" value={method.id} checked={paymentMethod === method.id} onChange={() => setPaymentMethod(method.id)} />
                <span className={`grid size-10 shrink-0 place-items-center rounded-lg text-sm font-black ${method.id === "GCASH" ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"}`}>{method.mark}</span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-900">{method.label}</span><span className="mt-0.5 block text-xs text-slate-500">{t(method.detail)}</span></span>
                {paymentMethod === method.id && <Check size={18} className="text-primary" />}
              </label>
            ))}
          </fieldset>

          {message && error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{t(message)}</p>}
          <div className="flex items-center gap-2 text-xs text-slate-500"><Smartphone size={15} /> {t("You’ll finish payment in the selected wallet.")}</div>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={() => setPaymentDialogOpen(false)}>{t("Cancel")}</Button>
            <Button type="button" disabled={busy} onClick={() => void createRequest(paymentMethod)}>
              {busy ? <><LoaderCircle className="animate-spin" size={16} /> {t("Preparing payment…")}</> : <>{t("Continue to payment")} <ArrowUpRight size={16} /></>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}
