import "server-only";

export type XenditPaymentMethod = "GCASH" | "PAYMAYA";

interface XenditInvoice {
  id: string;
  invoice_url: string;
  external_id: string;
}

export async function createXenditInvoice({
  referenceNo,
  amount,
  email,
  documentName,
  paymentMethod,
}: {
  referenceNo: string;
  amount: number;
  email: string;
  documentName: string;
  paymentMethod: XenditPaymentMethod;
}): Promise<XenditInvoice> {
  const secretKey = process.env.XENDIT_SECRET_KEY;
  const appUrl = process.env.APP_URL;
  if (!secretKey || !appUrl) {
    throw new Error("Xendit is not configured. Set XENDIT_SECRET_KEY and APP_URL.");
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(appUrl);
  } catch {
    throw new Error("APP_URL must be a valid absolute URL.");
  }
  if (baseUrl.protocol !== "https:" && baseUrl.hostname !== "localhost") {
    throw new Error("APP_URL must use HTTPS except for localhost.");
  }

  const successRedirectUrl = new URL("/payment/success", baseUrl);
  successRedirectUrl.searchParams.set("reference", referenceNo);
  const failureRedirectUrl = new URL("/services/request", baseUrl);
  failureRedirectUrl.searchParams.set("reference", referenceNo);
  failureRedirectUrl.searchParams.set("payment", "cancelled");
  const response = await fetch("https://api.xendit.co/v2/invoices", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      external_id: referenceNo,
      amount,
      currency: "PHP",
      description: `${documentName} document request`,
      payer_email: email,
      invoice_duration: 86400,
      payment_methods: [paymentMethod],
      success_redirect_url: successRedirectUrl.toString(),
      failure_redirect_url: failureRedirectUrl.toString(),
    }),
  });

  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("Xendit invoice creation failed.", { status: response.status, result });
    throw new Error("The payment page could not be created. Please try again.");
  }
  if (
    !result ||
    typeof result !== "object" ||
    !("id" in result) ||
    typeof result.id !== "string" ||
    !("invoice_url" in result) ||
    typeof result.invoice_url !== "string" ||
    !("external_id" in result) ||
    result.external_id !== referenceNo
  ) {
    console.error("Xendit returned an invalid invoice response.", result);
    throw new Error("The payment page returned an invalid response. Please try again.");
  }
  return { id: result.id, invoice_url: result.invoice_url, external_id: result.external_id };
}
