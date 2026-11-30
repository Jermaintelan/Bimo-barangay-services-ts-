import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffApi } from "@/lib/admin-auth";
import { sendRequestPickedUpNotification } from "@/lib/email";

const pickupSchema = z.object({ value: z.string().trim().min(1).max(300) });

export async function POST(request: Request) {
  const guard = await requireStaffApi();
  if (!guard.actor) return guard.response;
  const parsed = pickupSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter a Tracking ID or scan a pickup QR code." }, { status: 400 });
  }

  const scanValue = parsed.data.value;
  const parts = scanValue.split("|");
  const isQrPayload = parts.length === 4 && parts[0] === "SMART-BARANGAY" && parts[1] === "PICKUP";
  if (isQrPayload && (!parts[2] || !parts[3])) {
    return NextResponse.json({ message: "Scan a valid Smart Barangay pickup QR code." }, { status: 400 });
  }

  const { admin } = guard.actor;
  const lookup = admin
    .from("document_requests")
    .select("id, reference_no, user_id, doc_type, status, qr_token");
  let serviceRequest;
  if (isQrPayload) {
    const { data, error } = await lookup.eq("qr_token", parts[3]).maybeSingle();
    if (error) {
      console.error("Could not find a pickup request by QR token.", error);
      return NextResponse.json({ message: "Pickup validation is temporarily unavailable." }, { status: 503 });
    }
    serviceRequest = data;
  } else {
    const { data: byReference, error: referenceError } = await lookup.eq("reference_no", scanValue).maybeSingle();
    if (referenceError) {
      console.error("Could not find a pickup request by tracking ID.", referenceError);
      return NextResponse.json({ message: "Pickup validation is temporarily unavailable." }, { status: 503 });
    }
    if (byReference) {
      serviceRequest = byReference;
    } else {
      const { data: byToken, error: tokenError } = await admin
        .from("document_requests")
        .select("id, reference_no, user_id, doc_type, status, qr_token")
        .eq("qr_token", scanValue)
        .maybeSingle();
      if (tokenError) {
        console.error("Could not find a pickup request by QR token.", tokenError);
        return NextResponse.json({ message: "Pickup validation is temporarily unavailable." }, { status: 503 });
      }
      serviceRequest = byToken;
    }
  }
  if (!serviceRequest || (isQrPayload && parts[2] !== serviceRequest.reference_no)) {
    return NextResponse.json({ message: "No request matches this Tracking ID or pickup QR code." }, { status: 404 });
  }
  if (serviceRequest.status !== "ready_for_pickup") {
    return NextResponse.json({
      message: serviceRequest.status === "picked_up"
        ? "This document has already been picked up."
        : "This document is not ready for pickup.",
    }, { status: 409 });
  }

  const pickedUpAt = new Date().toISOString();
  const { data: updated, error: updateError } = await admin
    .from("document_requests")
    .update({ status: "picked_up", picked_up_at: pickedUpAt, updated_at: pickedUpAt })
    .eq("id", serviceRequest.id)
    .eq("status", "ready_for_pickup")
    .select("id");
  if (updateError) {
    console.error("Could not validate document pickup.", updateError);
    return NextResponse.json({ message: "Pickup could not be validated. Please retry." }, { status: 503 });
  }
  if (!updated?.length) {
    return NextResponse.json({ message: "Pickup was already validated or the request changed." }, { status: 409 });
  }

  const [{ data: resident, error: residentError }, { data: document, error: documentError }] = await Promise.all([
    admin.from("resident_profiles").select("first_name, last_name, email").eq("id", serviceRequest.user_id).maybeSingle(),
    admin.from("document_types").select("name").eq("code", serviceRequest.doc_type).maybeSingle(),
  ]);
  if (residentError || documentError) {
    console.error("Pickup was recorded, but notification details could not be loaded.", residentError || documentError);
    return NextResponse.json({
      message: "Pickup was validated, but the resident notification could not be prepared.",
      referenceNo: serviceRequest.reference_no,
      emailSent: false,
    });
  }

  let emailSent = false;
  if (resident?.email) {
    try {
      await sendRequestPickedUpNotification({
        email: resident.email,
        residentName: `${resident.first_name} ${resident.last_name}`.trim(),
        documentName: document?.name || serviceRequest.doc_type,
        referenceNo: serviceRequest.reference_no,
      });
      emailSent = true;
    } catch (error) {
      console.error("Pickup was recorded, but its confirmation email could not be sent.", error);
    }
  }
  return NextResponse.json({
    message: `Pickup validated successfully.${emailSent ? " Applicant notified." : " Notification email could not be sent."}`,
    referenceNo: serviceRequest.reference_no,
    emailSent,
  });
}
