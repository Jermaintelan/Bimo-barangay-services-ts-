import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Clock3,
  FileText,
  ReceiptText,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { PaymentReceiptActions } from "@/components/payment-receipt-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";
import { SupabaseConfigurationError } from "@/lib/supabase/errors";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";
import { getServerTranslator } from "@/lib/server-i18n";

export const dynamic = "force-dynamic";

function ReceiptMessage({
  t,
  title,
  message,
  reference,
  tone = "neutral",
}: {
  t: (text: string) => string;
  title: string;
  message: string;
  reference?: string;
  tone?: "neutral" | "warning" | "error";
}) {
  const Icon = tone === "warning" ? Clock3 : tone === "error" ? TriangleAlert : ReceiptText;
  const iconStyle = tone === "warning"
    ? "bg-amber-100 text-amber-800"
    : tone === "error"
      ? "bg-rose-100 text-rose-800"
      : "bg-slate-100 text-slate-700";

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardContent className="p-7 text-center sm:p-10">
        <span className={`mx-auto grid size-14 place-items-center rounded-full ${iconStyle}`}><Icon size={25} /></span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-950">{title}</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">{message}</p>
        {reference && (
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t("Request reference")}</p>
            <p className="mt-1 font-mono text-lg font-bold tracking-wide text-slate-900">{reference}</p>
          </div>
        )}
        <div className="mt-7 flex justify-center">
          <Button asChild><Link href="/dashboard"><ArrowLeft size={16} /> {t("Back to Dashboard")}</Link></Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string | string[] }>;
}) {
  const { t, locale } = await getServerTranslator();
  let resident;
  try {
    resident = await createSupabaseServer();
  } catch (error) {
    if (!(error instanceof SupabaseConfigurationError)) throw error;
    return <><SiteHeader /><main className="page-shell py-10"><SupabaseSetupNotice /></main></>;
  }

  const { data: authData, error: authError } = await resident.auth.getUser();
  const params = await searchParams;
  const rawReference = typeof params.reference === "string" ? params.reference.trim() : "";
  const reference = /^REQ-\d{4}-[A-Z0-9]{6}$/i.test(rawReference) ? rawReference.toUpperCase() : "";

  if (authError || !authData.user) {
    return (
      <>
        <SiteHeader />
        <main className="page-shell py-10 md:py-14">
          <div className="mx-auto max-w-2xl">
            <ReceiptMessage
              t={t}
              title={t("Sign in to view your receipt")}
              message={t("Your payment return was received. Sign in with the resident account used for this request to view its verified payment status.")}
              reference={reference || undefined}
            />
          </div>
        </main>
      </>
    );
  }

  if (!reference) {
    return (
      <>
        <SiteHeader />
        <main className="page-shell py-10 md:py-14">
          <div className="mx-auto max-w-2xl">
            <ReceiptMessage
              t={t}
              title={t("Receipt reference unavailable")}
              message={t("We could not identify the request for this payment return. Your payment status has not been assumed. Check your dashboard or contact the barangay office for help.")}
              tone="error"
            />
          </div>
        </main>
      </>
    );
  }

  let admin;
  try {
    admin = createSupabaseAdmin();
  } catch (error) {
    if (!(error instanceof SupabaseConfigurationError)) throw error;
    return <><SiteHeader /><main className="page-shell py-10"><SupabaseSetupNotice /></main></>;
  }

  const { data: serviceRequest, error: requestError } = await admin
    .from("document_requests")
    .select("id, reference_no, doc_type, copies, fee_amount, payment_status, status, created_at")
    .eq("user_id", authData.user.id)
    .eq("reference_no", reference)
    .maybeSingle();

  if (requestError) {
    console.error("Could not load a resident payment receipt request.", requestError);
    return (
      <>
        <SiteHeader />
        <main className="page-shell py-10 md:py-14">
          <div className="mx-auto max-w-2xl">
            <ReceiptMessage
              t={t}
              title={t("Receipt temporarily unavailable")}
              message={t("We could not load your request details. No payment status is inferred from the return link. Please try again or contact the barangay office.")}
              reference={reference}
              tone="error"
            />
          </div>
        </main>
      </>
    );
  }

  if (!serviceRequest) {
    return (
      <>
        <SiteHeader />
        <main className="page-shell py-10 md:py-14">
          <div className="mx-auto max-w-2xl">
            <ReceiptMessage
              t={t}
              title={t("Request not found")}
              message={t("This reference is not linked to the signed-in resident account. Check that you are using the account that submitted the request.")}
              reference={reference}
              tone="error"
            />
          </div>
        </main>
      </>
    );
  }

  const [paymentResult, documentResult] = await Promise.all([
    admin
      .from("xendit_document_payments")
      .select("payment_method, status, amount, paid_at")
      .eq("request_id", serviceRequest.id)
      .maybeSingle(),
    admin
      .from("document_types")
      .select("name")
      .eq("code", serviceRequest.doc_type)
      .maybeSingle(),
  ]);

  if (paymentResult.error || documentResult.error) {
    console.error("Could not load payment receipt details.", paymentResult.error || documentResult.error);
    return (
      <>
        <SiteHeader />
        <main className="page-shell py-10 md:py-14">
          <div className="mx-auto max-w-2xl">
            <ReceiptMessage
              t={t}
              title={t("Receipt temporarily unavailable")}
              message={t("The payment confirmation details are not available yet. We have not marked this payment as complete. Please try again shortly.")}
              reference={reference}
              tone="warning"
            />
          </div>
        </main>
      </>
    );
  }

  const payment = paymentResult.data;
  const amountMatches = payment && Number(payment.amount) === Number(serviceRequest.fee_amount);
  const isPaid = payment?.status === "paid" && serviceRequest.payment_status === "paid" && amountMatches;
  const isFailed = payment?.status === "expired" || payment?.status === "failed" || serviceRequest.status === "cancelled";
  const documentName = documentResult.data?.name || serviceRequest.doc_type.replaceAll("-", " ");
  const receiptDate = isPaid && payment.paid_at ? payment.paid_at : serviceRequest.created_at;
  const formattedDate = new Intl.DateTimeFormat(locale === "fil" ? "fil-PH" : "en-PH", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  }).format(new Date(receiptDate));
  const statusLabel = isPaid
    ? t("Payment confirmed")
    : isFailed
      ? t("Payment not confirmed")
      : t("Payment processing");
  const statusStyle = isPaid
    ? "bg-emerald-100 text-emerald-800"
    : isFailed
      ? "bg-rose-100 text-rose-800"
      : "bg-amber-100 text-amber-900";

  return (
    <>
      <SiteHeader />
      <main className="page-shell py-10 md:py-14">
        <div className="receipt-print mx-auto max-w-2xl">
          <div className="mb-6 text-center">
            <span className={`mx-auto grid size-14 place-items-center rounded-full ${isPaid ? "bg-emerald-100 text-emerald-800" : isFailed ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-900"}`}>
              {isPaid ? <BadgeCheck size={27} /> : isFailed ? <TriangleAlert size={25} /> : <Clock3 size={25} />}
            </span>
            <p className="mt-4 text-xs font-bold uppercase tracking-[.15em] text-slate-500">{t("Online payment")}</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
              {isPaid ? t("Payment receipt") : isFailed ? t("Payment not confirmed") : t("Payment is processing")}
            </h1>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
              {isPaid
                ? t("Your payment has been verified. Keep this receipt for your records.")
                : isFailed
                  ? t("We have not recorded a completed payment for this request. Contact the barangay office if you believe you were charged.")
                  : t("We have received your return from Xendit. The receipt will be confirmed after the payment notification is verified.")}
            </p>
          </div>

          <Card className="overflow-hidden border-slate-200 shadow-sm">
            <CardHeader className="border-b bg-slate-50/80">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{t("Request reference")}</p>
                  <CardTitle className="mt-2 flex items-center gap-2 font-mono text-xl tracking-wide text-slate-950">
                    <ReceiptText size={19} className="text-primary" /> {serviceRequest.reference_no}
                  </CardTitle>
                </div>
                <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle}`}>{statusLabel}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-5 p-5 sm:p-7">
              {!isPaid && (
                <div className={`rounded-xl border p-4 text-sm leading-6 ${isFailed ? "border-rose-200 bg-rose-50 text-rose-900" : "border-amber-200 bg-amber-50 text-amber-950"}`} role="status">
                  {isFailed
                    ? t("This is not a paid receipt. If you completed payment, allow time for confirmation or contact the barangay office with your reference number.")
                    : t("You can return to your dashboard; the request will be submitted once payment is confirmed.")}
                </div>
              )}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{t("Document service")}</p>
                  <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-slate-900"><FileText size={16} className="text-slate-500" />{documentName}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{t("Payment method")}</p>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">
                    {payment?.payment_method === "GCASH" ? "GCash" : payment?.payment_method === "PAYMAYA" ? "Maya" : t("Unavailable")}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{t("Copies")}</p>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">{serviceRequest.copies}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{t(isPaid ? "Payment date" : "Request date")}</p>
                  <p className="mt-1.5 text-sm font-semibold text-slate-900">{formattedDate}</p>
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-slate-600">{t("Total amount")}</span>
                  <span className="text-2xl font-bold tracking-tight text-slate-950">₱{Number(serviceRequest.fee_amount).toFixed(2)}</span>
                </div>
              </div>
              <div className="flex items-start gap-2 border-t pt-4 text-xs leading-5 text-slate-500">
                <ShieldCheck size={15} className="mt-0.5 shrink-0" />
                <p>{t("Payment status and receipt details are read from your request and verified payment records, not from the return URL.")}</p>
              </div>
            </CardContent>
          </Card>

          <PaymentReceiptActions canPrint={Boolean(isPaid)} />
        </div>
      </main>
    </>
  );
}
