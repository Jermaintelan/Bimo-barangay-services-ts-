import { createHash, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyIdentityResult } from "@/lib/identity-token";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const registrationSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  middleName: z.string().trim().max(80).optional().default(""),
  suffix: z.string().trim().max(20).optional().default(""),
  birthdate: z.iso.date(),
  birthplace: z.string().trim().max(120).optional().default(""),
  gender: z.string().trim().min(1).max(30),
  civilStatus: z.string().trim().min(1).max(30),
  nationality: z.string().trim().min(1).max(60).default("Filipino"),
  religion: z.string().trim().max(80).optional().default(""),
  street: z.string().trim().min(1).max(180),
  barangay: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  province: z.string().trim().min(1).max(100),
  zipCode: z.string().trim().max(12).optional().default(""),
  homePhone: z.string().trim().optional().default(""),
  mobilePhone: z.string().trim().regex(/^09\d{2}-\d{3}-\d{4}$/),
  idType: z.string().trim().min(1).max(80),
  idNumber: z.string().trim().min(2).max(80),
  employmentStatus: z.enum(["unemployed", "student", "employed"]),
  occupation: z.string().trim().max(100).optional().default(""),
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(128).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/),
  verificationToken: z.string().min(1),
  faceDescriptor: z.array(z.number().finite()).length(128),
  identityNoticeAcknowledged: z.literal(true),
  agreeTerms: z.literal(true),
});

function isValidImage(value: FormDataEntryValue | null): value is File {
  return value instanceof File && IMAGE_TYPES.has(value.type) && value.size > 0 && value.size <= MAX_FILE_BYTES;
}

function descriptorDistance(first: number[], second: number[]) {
  return Math.sqrt(first.reduce((sum, value, index) => sum + (value - second[index]) ** 2, 0));
}

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ message: "The registration details could not be read." }, { status: 400 });
  }

  let faceDescriptor: unknown;
  try {
    faceDescriptor = JSON.parse(String(form.get("faceDescriptor") || "null"));
  } catch {
    return NextResponse.json({ message: "The face verification data is invalid. Complete the camera check again." }, { status: 400 });
  }

  const parsed = registrationSchema.safeParse({
    firstName: form.get("firstName"),
    lastName: form.get("lastName"),
    middleName: form.get("middleName") || "",
    suffix: form.get("suffix") || "",
    birthdate: form.get("birthdate"),
    birthplace: form.get("birthplace") || "",
    gender: form.get("gender"),
    civilStatus: form.get("civilStatus"),
    nationality: form.get("nationality") || "Filipino",
    religion: form.get("religion") || "",
    street: form.get("street"),
    barangay: form.get("barangay"),
    city: form.get("city"),
    province: form.get("province"),
    zipCode: form.get("zipCode") || "",
    homePhone: form.get("homePhone") || "",
    mobilePhone: form.get("mobilePhone"),
    idType: form.get("idType"),
    idNumber: form.get("idNumber"),
    employmentStatus: form.get("employmentStatus"),
    occupation: form.get("occupation") || "",
    email: form.get("email"),
    password: form.get("password"),
    verificationToken: form.get("verificationToken"),
    faceDescriptor,
    identityNoticeAcknowledged: form.get("identityNoticeAcknowledged") === "1",
    agreeTerms: form.get("agreeTerms") === "1",
  });
  if (!parsed.success) {
    return NextResponse.json({ message: "Check the required fields and password requirements, then try again." }, { status: 400 });
  }

  const frontImage = form.get("idFrontImage");
  const backImage = form.get("idBackImage");
  if (!isValidImage(frontImage) || !isValidImage(backImage)) {
    return NextResponse.json({ message: "Upload clear JPG, PNG, or WebP images of both sides of your ID (up to 5 MB each)." }, { status: 400 });
  }

  const { data: registration } = parsed;
  if (registration.birthdate >= new Date().toISOString().slice(0, 10)) {
    return NextResponse.json({ message: "Enter a valid date of birth in the past." }, { status: 400 });
  }
  if (registration.employmentStatus === "employed" && !registration.occupation) {
    return NextResponse.json({ message: "Add your occupation to continue." }, { status: 400 });
  }

  let identity: Awaited<ReturnType<typeof verifyIdentityResult>>;
  try {
    identity = await verifyIdentityResult(registration.verificationToken);
  } catch {
    return NextResponse.json({ message: "Your face verification expired. Please repeat the live camera check." }, { status: 400 });
  }
  const email = registration.email;
  const frontImageSha256 = createHash("sha256").update(Buffer.from(await frontImage.arrayBuffer())).digest("hex");
  if (
    identity.context !== "registration" ||
    identity.email !== email ||
    identity.idImageSha256 !== frontImageSha256 ||
    Number(identity.faceMatchScore) < 80 ||
    Number(identity.livenessScore) < 50
  ) {
    return NextResponse.json({ message: "Your ID or face check no longer matches. Please complete face verification again." }, { status: 400 });
  }

  let supabase;
  try {
    supabase = createSupabaseAdmin();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }
  const { data: emailCheck, error: emailError } = await supabase
    .from("email_verifications")
    .select("verified_at, expires_at")
    .eq("email", email)
    .maybeSingle();
  if (emailError) {
    console.error("Could not check the verified registration email.", emailError);
    return NextResponse.json({ message: "Email verification could not be checked. Please try again." }, { status: 503 });
  }
  if (!emailCheck?.verified_at || new Date(emailCheck.expires_at).getTime() <= Date.now()) {
    return NextResponse.json({ message: "Verify your email address before creating your account." }, { status: 400 });
  }

  const { data: existingProfile, error: duplicateError } = await supabase
    .from("resident_profiles")
    .select("id, id_number")
    .eq("id_number", registration.idNumber)
    .limit(1)
    .maybeSingle();
  if (duplicateError) {
    console.error("Could not check existing resident records.", duplicateError);
    return NextResponse.json({ message: "We could not check for an existing resident account. Try again later." }, { status: 503 });
  }
  if (existingProfile) {
    return NextResponse.json({ message: "An account already uses this ID number. Contact barangay staff if you need help." }, { status: 409 });
  }

  const { data: profiles, error: descriptorError } = await supabase
    .from("resident_profiles")
    .select("face_descriptor")
    .not("face_descriptor", "is", null);
  if (descriptorError) {
    console.error("Could not check existing face descriptors.", descriptorError);
    return NextResponse.json({ message: "We could not check your face against existing accounts. Try again later." }, { status: 503 });
  }
  const hasDuplicateFace = (profiles || []).some((profile) => {
    const descriptor = profile.face_descriptor;
    return Array.isArray(descriptor) &&
      descriptor.length === 128 &&
      descriptor.every((value: unknown) => typeof value === "number" && Number.isFinite(value)) &&
      descriptorDistance(registration.faceDescriptor, descriptor) <= 0.55;
  });
  if (hasDuplicateFace) {
    return NextResponse.json(
      { message: "This face is already associated with a resident account. Please contact barangay staff to verify your identity." },
      { status: 409 },
    );
  }

  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email,
    password: registration.password,
    email_confirm: true,
    user_metadata: { first_name: registration.firstName, last_name: registration.lastName },
  });
  if (createError || !created.user) {
    if (createError?.message.toLowerCase().includes("already")) {
      return NextResponse.json({ message: "An account with this email already exists. Please sign in instead." }, { status: 409 });
    }
    console.error("Could not create a resident auth account.", createError);
    return NextResponse.json({ message: "Your account could not be created. Please try again later." }, { status: 503 });
  }

  const userId = created.user.id;
  const storage = supabase.storage.from("resident-documents");
  const frontPath = `${userId}/id-front-${randomUUID()}.${frontImage.type.split("/")[1]}`;
  const backPath = `${userId}/id-back-${randomUUID()}.${backImage.type.split("/")[1]}`;
  const uploadedPaths: string[] = [];
  let duplicateProfileConflict = false;

  try {
    const { error: frontUploadError } = await storage.upload(frontPath, frontImage, {
      contentType: frontImage.type,
      upsert: false,
    });
    if (frontUploadError) throw frontUploadError;
    uploadedPaths.push(frontPath);

    const { error: backUploadError } = await storage.upload(backPath, backImage, {
      contentType: backImage.type,
      upsert: false,
    });
    if (backUploadError) throw backUploadError;
    uploadedPaths.push(backPath);

    const { error: profileError } = await supabase.from("resident_profiles").insert({
      id: userId,
      email,
      first_name: registration.firstName,
      last_name: registration.lastName,
      middle_name: registration.middleName || null,
      suffix: registration.suffix || null,
      birthdate: registration.birthdate,
      birthplace: registration.birthplace || null,
      gender: registration.gender,
      civil_status: registration.civilStatus,
      nationality: registration.nationality,
      religion: registration.religion || null,
      street_address: registration.street,
      barangay: registration.barangay,
      city: registration.city,
      province: registration.province,
      zip_code: registration.zipCode || null,
      home_phone: registration.homePhone || null,
      mobile_phone: registration.mobilePhone,
      id_type: registration.idType,
      id_number: registration.idNumber,
      employment_status: registration.employmentStatus,
      occupation: registration.occupation || null,
      valid_id_front_path: frontPath,
      valid_id_back_path: backPath,
      face_descriptor: registration.faceDescriptor,
      identity_verification_status: "verified",
    });
    if (profileError?.code === "23505") {
      duplicateProfileConflict = true;
      throw profileError;
    }
    if (profileError) throw profileError;

    const { error: verificationError } = await supabase.from("identity_verifications").insert({
      user_id: userId,
      context: "registration",
      face_match_score: Number(identity.faceMatchScore),
      liveness_score: Number(identity.livenessScore),
      face_match_status: "verified",
      liveness_status: "verified",
    });
    if (verificationError) throw verificationError;
  } catch (error) {
    if (!duplicateProfileConflict) console.error("Could not finish resident registration.", error);
    if (uploadedPaths.length) {
      const { error: removeError } = await storage.remove(uploadedPaths);
      if (removeError) console.error("Could not remove incomplete resident ID uploads.", removeError);
    }
    const { error: deleteUserError } = await supabase.auth.admin.deleteUser(userId);
    if (deleteUserError) console.error("Could not remove an incomplete resident auth account.", deleteUserError);
    if (duplicateProfileConflict) {
      return NextResponse.json(
        { message: "An account already uses this email or ID number. Contact the barangay office for account recovery." },
        { status: 409 },
      );
    }
    return NextResponse.json({ message: "Your account could not be saved. Please try again." }, { status: 503 });
  }

  const { error: consumeError } = await supabase.from("email_verifications").delete().eq("email", email);
  if (consumeError) console.error("Could not remove a consumed email verification record.", consumeError);

  return NextResponse.json({ message: "Your resident account has been created. You can now sign in." }, { status: 201 });
}
