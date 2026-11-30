import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffApi } from "@/lib/admin-auth";
import { sendResidentAccountApprovedNotification } from "@/lib/email";

const residentActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("status"),
    id: z.string().uuid(),
    status: z.enum(["active", "disabled", "pending_approval"]),
  }),
  z.object({ action: z.literal("delete"), id: z.string().uuid() }),
  z.object({
    action: z.literal("edit"),
    id: z.string().uuid(),
    firstName: z.string().trim().min(1).max(100),
    middleName: z.string().trim().max(100).default(""),
    lastName: z.string().trim().min(1).max(100),
    suffix: z.string().trim().max(20).default(""),
    email: z.email().transform((value) => value.trim().toLowerCase()),
    mobilePhone: z.string().trim().max(30).default(""),
    streetAddress: z.string().trim().max(255).default(""),
    employmentStatus: z.enum(["unemployed", "student", "employed"]),
    occupation: z.string().trim().max(120).default(""),
    newPassword: z.union([z.literal(""), z.string().min(6).max(128)]).optional().default(""),
  }),
]);

export async function GET(request: Request) {
  const guard = await requireStaffApi();
  if (!guard.actor) return guard.response;
  const search = (new URL(request.url).searchParams.get("search") || "").trim().toLowerCase();
  const { data, error } = await guard.actor.admin
    .from("resident_profiles")
    .select("id, email, first_name, middle_name, last_name, suffix, mobile_phone, street_address, barangay, city, province, birthdate, civil_status, employment_status, occupation, status, profile_pic_path, valid_id_front_path, valid_id_back_path, created_at")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) {
    console.error("Could not load resident accounts for staff.", error);
    return NextResponse.json({ message: "Resident accounts could not be loaded." }, { status: 503 });
  }

  const residents = await Promise.all((data || []).map(async (resident) => {
    const [frontResult, backResult, profileResult] = await Promise.all([
      resident.valid_id_front_path
        ? guard.actor.admin.storage.from("resident-documents").createSignedUrl(resident.valid_id_front_path, 300)
        : Promise.resolve({ data: null, error: null }),
      resident.valid_id_back_path
        ? guard.actor.admin.storage.from("resident-documents").createSignedUrl(resident.valid_id_back_path, 300)
        : Promise.resolve({ data: null, error: null }),
      resident.profile_pic_path
        ? guard.actor.admin.storage.from("resident-documents").createSignedUrl(resident.profile_pic_path, 300)
        : Promise.resolve({ data: null, error: null }),
    ]);
    if (frontResult.error || backResult.error || profileResult.error) {
      console.error("Could not create a short-lived resident image preview link.", frontResult.error || backResult.error || profileResult.error);
    }
    return {
      ...resident,
      full_name: [resident.first_name, resident.middle_name, resident.last_name, resident.suffix].filter(Boolean).join(" "),
      address: [resident.street_address, resident.barangay].filter(Boolean).join(", "),
      valid_id_front_url: frontResult.data?.signedUrl || null,
      valid_id_back_url: backResult.data?.signedUrl || null,
      profile_pic_url: profileResult.data?.signedUrl || null,
    };
  }));
  const filtered = residents.filter((resident) => !search || [
    resident.full_name, resident.email, resident.mobile_phone, resident.address,
  ].some((value) => (value || "").toLowerCase().includes(search)));
  return NextResponse.json({ residents: filtered });
}

export async function PATCH(request: Request) {
  const guard = await requireStaffApi();
  if (!guard.actor) return guard.response;
  const parsed = residentActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "The resident account details are incomplete or invalid." }, { status: 400 });
  }
  const { admin } = guard.actor;
  const { id, action } = parsed.data;

  if (action === "delete") {
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) {
      console.error("Could not delete a resident account.", error);
      return NextResponse.json({ message: "Resident account could not be deleted." }, { status: 503 });
    }
    return NextResponse.json({ message: "Resident account and associated request history deleted." });
  }

  const { data: current, error: currentError } = await admin
    .from("resident_profiles")
    .select("email, first_name, last_name, middle_name, suffix, mobile_phone, street_address, employment_status, occupation, status")
    .eq("id", id)
    .maybeSingle();
  if (currentError) {
    console.error("Could not load the resident account before updating it.", currentError);
    return NextResponse.json({ message: "Resident account could not be loaded." }, { status: 503 });
  }
  if (!current) return NextResponse.json({ message: "Resident account not found." }, { status: 404 });

  if (action === "status") {
    const { error } = await admin
      .from("resident_profiles")
      .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) {
      console.error("Could not update a resident account status.", error);
      return NextResponse.json({ message: "Resident account status could not be updated." }, { status: 503 });
    }
    let emailSent = false;
    if (parsed.data.status === "active" && current.status !== "active" && current.email) {
      try {
        await sendResidentAccountApprovedNotification(current.email, `${current.first_name} ${current.last_name}`.trim());
        emailSent = true;
      } catch (emailError) {
        console.error("The resident account was approved, but its email could not be sent.", emailError);
      }
    }
    return NextResponse.json({
      message: `Resident account marked ${parsed.data.status}.${emailSent ? " Approval email sent." : ""}`,
      emailSent,
    });
  }

  const phoneDigits = parsed.data.mobilePhone.replace(/\D/g, "");
  if (phoneDigits && !/^09\d{9}$/.test(phoneDigits)) {
    return NextResponse.json({ message: "Enter a valid Philippine mobile number beginning with 09." }, { status: 400 });
  }
  if (parsed.data.employmentStatus === "employed" && !parsed.data.occupation) {
    return NextResponse.json({ message: "Occupation is required for employed residents." }, { status: 400 });
  }
  const mobilePhone = phoneDigits
    ? `${phoneDigits.slice(0, 4)}-${phoneDigits.slice(4, 7)}-${phoneDigits.slice(7)}`
    : "";
  const profileUpdate = {
    first_name: parsed.data.firstName,
    middle_name: parsed.data.middleName || null,
    last_name: parsed.data.lastName,
    suffix: parsed.data.suffix || null,
    email: parsed.data.email,
    mobile_phone: mobilePhone,
    street_address: parsed.data.streetAddress,
    employment_status: parsed.data.employmentStatus,
    occupation: parsed.data.employmentStatus === "employed" ? parsed.data.occupation : null,
    updated_at: new Date().toISOString(),
  };
  const { error: profileUpdateError } = await admin.from("resident_profiles").update(profileUpdate).eq("id", id);
  if (profileUpdateError) {
    console.error("Could not update resident information.", profileUpdateError);
    return NextResponse.json({ message: "Resident information could not be saved." }, { status: 503 });
  }

  const authUpdate: { email?: string; password?: string; email_confirm?: boolean } = {};
  if (parsed.data.email !== current.email) {
    authUpdate.email = parsed.data.email;
    authUpdate.email_confirm = true;
  }
  if (parsed.data.newPassword) authUpdate.password = parsed.data.newPassword;
  if (Object.keys(authUpdate).length) {
    const { error: authUpdateError } = await admin.auth.admin.updateUserById(id, authUpdate);
    if (authUpdateError) {
      const { error: rollbackError } = await admin.from("resident_profiles").update({
        first_name: current.first_name,
        middle_name: current.middle_name,
        last_name: current.last_name,
        suffix: current.suffix,
        email: current.email,
        mobile_phone: current.mobile_phone,
        street_address: current.street_address,
        employment_status: current.employment_status,
        occupation: current.occupation,
      }).eq("id", id);
      if (rollbackError) console.error("Could not roll back resident details after an auth update failed.", rollbackError);
      console.error("Could not update resident authentication details.", authUpdateError);
      return NextResponse.json({ message: "Resident profile was not saved because the login email or password could not be updated." }, { status: 503 });
    }
  }
  return NextResponse.json({ message: "Resident information updated." });
}
