import "server-only";
import nodemailer from "nodemailer";

function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD) {
    throw new Error("SMTP is not configured. Set the SMTP variables listed in .env.example.");
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  });
}

function sender() {
  const { SMTP_FROM_NAME, SMTP_FROM_EMAIL } = process.env;
  if (!SMTP_FROM_EMAIL) {
    throw new Error("SMTP_FROM_EMAIL is not configured.");
  }
  return { name: SMTP_FROM_NAME || "Barangay San Rafael I", address: SMTP_FROM_EMAIL };
}

export async function sendVerificationCode(email: string, code: string) {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: sender(),
    to: email,
    subject: "Your Barangay Services verification code",
    text: `Your verification code is ${code}. It expires in 10 minutes. If you did not request this code, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:32px;border:1px solid #e2e8f0;border-radius:16px;color:#0f172a"><p style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#166534">Barangay San Rafael I</p><h1 style="font-size:24px">Verify your email</h1><p>Use this one-time code to continue creating your resident account.</p><p style="padding:18px;background:#f1f5f9;border-radius:12px;text-align:center;font-size:32px;font-weight:700;letter-spacing:10px">${code}</p><p style="font-size:14px;color:#475569">This code expires in 10 minutes. If you did not request it, you can ignore this email.</p></div>`,
  });
}

export async function sendResidentLoginCode(email: string, code: string) {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: sender(),
    to: email,
    subject: "Your Barangay Services sign-in code",
    text: `Your sign-in verification code is ${code}. It expires in 10 minutes. If you did not try to sign in, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:32px;border:1px solid #e2e8f0;border-radius:16px;color:#0f172a"><p style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#166534">Barangay San Rafael I</p><h1 style="font-size:24px">Confirm your sign-in</h1><p>Enter this one-time code in the resident portal to finish signing in.</p><p style="padding:18px;background:#f1f5f9;border-radius:12px;text-align:center;font-size:32px;font-weight:700;letter-spacing:10px">${code}</p><p style="font-size:14px;color:#475569">This code expires in 10 minutes. If you did not try to sign in, secure your account and ignore this email.</p></div>`,
  });
}

export async function sendPasswordResetCode(email: string, code: string) {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: sender(),
    to: email,
    subject: "Your Barangay Services password reset code",
    text: `Your password reset code is ${code}. It expires in 15 minutes. If you did not request a reset, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:32px;border:1px solid #e2e8f0;border-radius:16px;color:#0f172a"><p style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#166534">Barangay San Rafael I</p><h1 style="font-size:24px">Reset your password</h1><p>Use this one-time code to reset your resident account password.</p><p style="padding:18px;background:#f1f5f9;border-radius:12px;text-align:center;font-size:32px;font-weight:700;letter-spacing:10px">${code}</p><p style="font-size:14px;color:#475569">This code expires in 15 minutes. If you did not request a password reset, you can ignore this email.</p></div>`,
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character] || character);
}

export async function sendAdminLoginCode(email: string, fullName: string, code: string) {
  const safeName = escapeHtml(fullName);
  const transporter = createTransporter();
  await transporter.sendMail({
    from: sender(),
    to: email,
    subject: "Your Barangay Staff Portal security code",
    text: `Hello ${fullName}, your staff portal verification code is ${code}. It expires in 10 minutes.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:32px;border:1px solid #e2e8f0;border-radius:12px;color:#1a2530"><p style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#555">Barangay San Rafael I Staff Portal</p><h1 style="font-size:24px">Sign-in verification</h1><p>Hello ${safeName}, use this one-time code to continue signing in.</p><p style="padding:18px;background:#f4f6f9;border-radius:8px;text-align:center;font-size:32px;font-weight:700;letter-spacing:10px">${code}</p><p style="font-size:14px;color:#4a5568">This code expires in 10 minutes. If you did not request it, you can ignore this email.</p></div>`,
  });
}

export async function sendRequestStatusNotification(input: {
  email: string;
  residentName: string;
  documentName: string;
  referenceNo: string;
  status: string;
  pickupDate: string | null;
  remarks: string;
  declineReason: string;
  qrToken: string | null;
}) {
  const statusLabel = input.status.replaceAll("_", " ");
  const safeName = escapeHtml(input.residentName);
  const safeDocument = escapeHtml(input.documentName);
  const safeReference = escapeHtml(input.referenceNo);
  const safeRemarks = escapeHtml(input.remarks);
  const safeReason = escapeHtml(input.declineReason);
  const qrPayload = input.qrToken
    ? `SMART-BARANGAY|PICKUP|${input.referenceNo}|${input.qrToken}`
    : "";
  const qrImage = qrPayload
    ? `https://quickchart.io/qr?size=240&margin=2&text=${encodeURIComponent(qrPayload)}`
    : "";
  const isDeclined = input.status === "rejected" || input.status === "cancelled";
  const detail = isDeclined
    ? `<p><strong>Reason:</strong> ${safeReason || safeRemarks || "Please contact the Barangay Office for details."}</p>`
    : `<p><strong>Status:</strong> ${escapeHtml(statusLabel)}</p>${input.pickupDate ? `<p><strong>Target pickup date:</strong> ${escapeHtml(input.pickupDate)}</p>` : ""}${safeRemarks ? `<p><strong>Staff instructions:</strong> ${safeRemarks}</p>` : ""}`;
  const transporter = createTransporter();
  await transporter.sendMail({
    from: sender(),
    to: input.email,
    subject: `Update for barangay document request ${input.referenceNo}`,
    text: `Hello ${input.residentName}, your ${input.documentName} request (${input.referenceNo}) is now ${statusLabel}.${input.pickupDate ? ` Target pickup date: ${input.pickupDate}.` : ""}${input.remarks ? ` Staff instructions: ${input.remarks}` : ""}${input.declineReason ? ` Reason: ${input.declineReason}` : ""}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:32px auto;padding:32px;border:1px solid #e2e8f0;border-radius:12px;color:#1a2530"><p style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#555">Barangay San Rafael I</p><h1 style="font-size:24px">Document request update</h1><p>Hello ${safeName}, there is an update for your <strong>${safeDocument}</strong> request.</p><p><strong>Tracking ID:</strong> ${safeReference}</p>${detail}${qrImage ? `<div style="margin-top:20px;text-align:center"><strong>Pickup QR Code</strong><br><img src="${qrImage}" width="240" height="240" alt="Pickup QR code"><p>Show this QR code to staff when collecting your document.</p></div>` : ""}<p style="font-size:13px;color:#718096">For help, contact the Barangay Office.</p></div>`,
  });
}

export async function sendRequestPickedUpNotification(input: {
  email: string;
  residentName: string;
  documentName: string;
  referenceNo: string;
}) {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: sender(),
    to: input.email,
    subject: `Document pickup confirmed: ${input.referenceNo}`,
    text: `Hello ${input.residentName}, pickup of your ${input.documentName} request (${input.referenceNo}) has been validated by Barangay Staff.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:32px;border:1px solid #e2e8f0;border-radius:12px;color:#1a2530"><p style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#555">Barangay San Rafael I</p><h1 style="font-size:24px">Pickup confirmed</h1><p>Hello ${escapeHtml(input.residentName)}, pickup of your <strong>${escapeHtml(input.documentName)}</strong> request (${escapeHtml(input.referenceNo)}) has been validated by staff.</p></div>`,
  });
}

export async function sendResidentAccountApprovedNotification(email: string, residentName: string) {
  const transporter = createTransporter();
  await transporter.sendMail({
    from: sender(),
    to: email,
    subject: "Your Barangay resident account is approved",
    text: `Hello ${residentName}, your resident account has been approved. You can now sign in to the Barangay Services portal.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:32px;border:1px solid #e2e8f0;border-radius:12px;color:#1a2530"><p style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#555">Barangay San Rafael I</p><h1 style="font-size:24px">Resident account approved</h1><p>Hello ${escapeHtml(residentName)}, your resident account has been approved. You can now sign in to the Barangay Services portal.</p></div>`,
  });
}
