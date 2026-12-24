import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffApi } from "@/lib/admin-auth";
import { sendRequestStatusNotification } from "@/lib/email";

const requestStatus = z.enum(["pending", "processing", "ready_for_pickup", "rejected", "cancelled"]);
const updateSchema = z.object({
  id: z.string().uuid(),
  status: requestStatus,
  pickupDate: z.union([z.iso.date(), z.literal("")]).optional().default(""),
  adminRemarks: z.string().max(2000).optional().default(""),
  declineReason: z.string().max(2000).optional().default(""),
});

export async function GET(request: Request) {
  const guard = await requireStaffApi();
  if (!guard.actor) return guard.response;
  const { admin } = guard.actor;
  const params = new URL(request.url).searchParams;
  const status = params.get("status") || "all";
  const search = (params.get("search") || "").trim().toLowerCase();

  let query = admin
    .from("document_requests")
    .select("id, reference_no, user_id, doc_type, purpose, copies, notes, attachment_path, fee_amount, payment_status, status, pickup_date, admin_remarks, qr_token, created_at")
    .neq("status", "pending_payment")
    .order("created_at", { ascending: false })
    .limit(500);
  if (status !== "all" && requestStatus.safeParse(status).success) query = query.eq("status", status);

  const [requestResult, totalResult, pendingResult, readyResult, residentCountResult] = await Promise.all([
    query,
    admin.from("document_requests").select("id", { count: "exact", head: true }).neq("status", "pending_payment"),
    admin.from("document_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    admin.from("document_requests").select("id", { count: "exact", head: true }).in("status", ["ready_for_pickup", "picked_up", "completed"]),
    admin.from("resident_profiles").select("id", { count: "exact", head: true }),
  ]);
  const failure = requestResult.error || totalResult.error || pendingResult.error || readyResult.error || residentCountResult.error;
  if (failure) {
    console.error("Could not load staff document request data.", failure);
    return NextResponse.json({ message: "Document requests could not be loaded." }, { status: 503 });
  }

  const rows = requestResult.data || [];
  const userIds = [...new Set(rows.map((row) => row.user_id))];
  const documentCodes = [...new Set(rows.map((row) => row.doc_type))];
  const [profilesResult, documentsResult] = await Promise.all([
    userIds.length
      ? admin.from("resident_profiles").select("id, first_name, last_name, email, mobile_phone, street_address, barangay").in("id", userIds)
      : Promise.resolve({ data: [], error: null }),
    documentCodes.length
      ? admin.from("document_types").select("code, name").in("code", documentCodes)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (profilesResult.error || documentsResult.error) {
    console.error("Could not load staff request details.", profilesResult.error || documentsResult.error);
    return NextResponse.json({ message: "Request applicant details could not be loaded." }, { status: 503 });
  }

  const profiles = new Map((profilesResult.data || []).map((profile) => [profile.id, profile]));
  const documents = new Map((documentsResult.data || []).map((document) => [document.code, document.name]));
  const requests = rows.map((row) => {
    const resident = profiles.get(row.user_id);
    return {
      ...row,
      attachment_url: null as string | null,
      resident_name: resident ? `${resident.first_name} ${resident.last_name}`.trim() : `Resident ${row.user_id.slice(0, 8)}`,
      resident_email: resident?.email || "",
      resident_phone: resident?.mobile_phone || "",
      address: [resident?.street_address, resident?.barangay].filter(Boolean).join(", "),
      doc_name: documents.get(row.doc_type) || row.doc_type.replaceAll("-", " "),
    };
  }).filter((row) => !search || [
    row.reference_no, row.resident_name, row.resident_email, row.doc_name, row.purpose,
  ].some((value) => value.toLowerCase().includes(search)));
  await Promise.all(requests.map(async (row) => {
    if (!row.attachment_path) return;
    const { data: signedUrl, error: signedUrlError } = await admin.storage
      .from("resident-documents")
      .createSignedUrl(row.attachment_path, 300);
    if (signedUrlError) {
      console.error("Could not create a short-lived request attachment link.", signedUrlError);
      return;
    }
    row.attachment_url = signedUrl.signedUrl;
  }));

  return NextResponse.json({
    requests,
    stats: {
      total_requests: totalResult.count || 0,
      pending_requests: pendingResult.count || 0,
      completed_requests: readyResult.count || 0,
      total_users: residentCountResult.count || 0,
    },
  });
}

export async function PATCH(request: Request) {
  const guard = await requireStaffApi();
  if (!guard.actor) return guard.response;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter a valid request status and details." }, { status: 400 });
  }
  const { admin } = guard.actor;
  const { data: current, error: loadError } = await admin
    .from("document_requests")
    .select("id, reference_no, user_id, doc_type, qr_token")
    .eq("id", parsed.data.id)
    .maybeSingle();
  if (loadError) {
    console.error("Could not load the document request for staff processing.", loadError);
    return NextResponse.json({ message: "The document request could not be loaded." }, { status: 503 });
  }
  if (!current) return NextResponse.json({ message: "Document request not found." }, { status: 404 });

  const { data: resident, error: residentError } = await admin
    .from("resident_profiles")
    .select("first_name, last_name, email")
    .eq("id", current.user_id)
    .maybeSingle();
  if (residentError || !resident) {
    console.error("Could not load the resident for a request notification.", residentError);
    return NextResponse.json({ message: "The resident account could not be loaded." }, { status: 503 });
  }

  const status = parsed.data.status;
  const declineReason = parsed.data.declineReason.trim();
  if ((status === "rejected" || status === "cancelled") && !declineReason) {
    return NextResponse.json({ message: "Enter a reason before declining a request." }, { status: 400 });
  }
  const remarks = status === "rejected" || status === "cancelled"
    ? `Declined Reason: ${declineReason}${parsed.data.adminRemarks ? ` | Notes: ${parsed.data.adminRemarks.trim()}` : ""}`
    : parsed.data.adminRemarks.trim();
  const qrToken = status === "ready_for_pickup"
    ? current.qr_token || randomBytes(24).toString("hex")
    : current.qr_token;
  const { error: updateError } = await admin
    .from("document_requests")
    .update({
      status,
      pickup_date: parsed.data.pickupDate || null,
      admin_remarks: remarks || null,
      qr_token: qrToken,
      updated_at: new Date().toISOString(),
    })
    .eq("id", current.id);
  if (updateError) {
    console.error("Could not update a document request.", updateError);
    return NextResponse.json({ message: "The document request could not be updated." }, { status: 503 });
  }

  const { data: document } = await admin.from("document_types").select("name").eq("code", current.doc_type).maybeSingle();
  let emailSent = false;
  if (resident.email) {
    try {
      await sendRequestStatusNotification({
        email: resident.email,
        residentName: `${resident.first_name} ${resident.last_name}`.trim(),
        documentName: document?.name || current.doc_type,
        referenceNo: current.reference_no,
        status,
        pickupDate: parsed.data.pickupDate || null,
        remarks,
        declineReason,
        qrToken: status === "ready_for_pickup" ? qrToken : null,
      });
      emailSent = true;
    } catch (error) {
      console.error("The request status was saved, but its notification email could not be sent.", error);
    }
  }
  return NextResponse.json({
    message: emailSent
      ? "Request status updated and applicant notified."
      : "Request status updated, but the notification email could not be sent.",
    emailSent,
  });
}
