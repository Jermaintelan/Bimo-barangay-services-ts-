import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { signIdentityResult } from "@/lib/identity-token";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";
import { supabaseConfigurationResponse, SupabaseConfigurationError } from "@/lib/supabase/errors";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function isImage(file: FormDataEntryValue | null): file is File {
  return file instanceof File && ALLOWED_TYPES.has(file.type) && file.size > 0 && file.size <= MAX_FILE_BYTES;
}

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ message: "The camera verification upload could not be read." }, { status: 400 });
  }

  const idImage = form.get("id_document");
  const frames = Array.from({ length: 5 }, (_, index) => form.get(`live_frame_${index + 1}`));
  const context = form.get("context") || "registration";
  const email = String(form.get("email") || "").trim().toLowerCase();
  if (!isImage(idImage) || !frames.every(isImage)) {
    return NextResponse.json(
      { message: "Upload a clear JPG, PNG, or WebP ID image and five live camera frames (each up to 5 MB)." },
      { status: 400 },
    );
  }
  if (form.get("identity_notice_acknowledged") !== "1") {
    return NextResponse.json({ message: "Please review and accept the identity-processing notice first." }, { status: 400 });
  }
  if (!email || !["registration", "document_request"].includes(String(context))) {
    return NextResponse.json({ message: "The verification details are incomplete." }, { status: 400 });
  }

  let userId: string | undefined;
  if (context === "document_request") {
    let serverSupabase;
    try {
      serverSupabase = await createSupabaseServer();
    } catch (error) {
      if (error instanceof SupabaseConfigurationError) return supabaseConfigurationResponse(error);
      console.error("Could not initialize resident identity verification.", error);
      return NextResponse.json({ message: "Resident sign-in is unavailable." }, { status: 503 });
    }
    const { data: authData, error: authError } = await serverSupabase.auth.getUser();
    if (authError || !authData.user || authData.user.email?.toLowerCase() !== email) {
      return NextResponse.json({ message: "Sign in with the resident account before verifying your face." }, { status: 401 });
    }
    userId = authData.user.id;

    let admin;
    try {
      admin = createSupabaseAdmin();
    } catch (error) {
      return supabaseConfigurationResponse(error);
    }
    const { data: profile, error: profileError } = await admin
      .from("resident_profiles")
      .select("valid_id_front_path")
      .eq("id", userId)
      .maybeSingle();
    if (profileError || !profile?.valid_id_front_path) {
      if (profileError) console.error("Could not find the registered resident ID image.", profileError);
      return NextResponse.json({ message: "Your registered ID is unavailable for face verification. Contact barangay staff for assistance." }, { status: 400 });
    }
    const { data: registeredId, error: downloadError } = await admin.storage
      .from("resident-documents")
      .download(profile.valid_id_front_path);
    if (downloadError || !registeredId) {
      if (downloadError) console.error("Could not load the registered resident ID image.", downloadError);
      return NextResponse.json({ message: "Your registered ID could not be loaded. Please contact barangay staff." }, { status: 503 });
    }
    const registeredHash = createHash("sha256").update(Buffer.from(await registeredId.arrayBuffer())).digest("hex");
    const submittedHash = createHash("sha256").update(Buffer.from(await idImage.arrayBuffer())).digest("hex");
    if (registeredHash !== submittedHash) {
      return NextResponse.json({ message: "Face verification must use the front ID saved to your resident account." }, { status: 400 });
    }
  }

  const serviceUrl = process.env.IDENTITY_AI_URL;
  const serviceKey = process.env.IDENTITY_AI_API_KEY;
  if (!serviceUrl || !serviceKey) {
    return NextResponse.json({ message: "The secure identity verification service is not configured." }, { status: 503 });
  }

  const upstreamForm = new FormData();
  upstreamForm.append("id_image", idImage, idImage.name);
  frames.forEach((frame, index) => upstreamForm.append(`live_frame_${index + 1}`, frame, `live-${index + 1}.jpg`));

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(new URL("/verify", serviceUrl.endsWith("/") ? serviceUrl : `${serviceUrl}/`), {
      method: "POST",
      headers: { "x-identity-ai-key": serviceKey },
      body: upstreamForm,
      signal: AbortSignal.timeout(55_000),
      cache: "no-store",
    });
  } catch (error) {
    console.error("Identity verification service request failed.", error);
    return NextResponse.json({ message: "The identity verification service is unavailable. Please try again." }, { status: 503 });
  }

  const result = await upstreamResponse.json().catch(() => null);
  if (!upstreamResponse.ok || !result || result.success !== true) {
    const message = typeof result?.detail === "string"
      ? result.detail
      : typeof result?.reason === "string"
        ? result.reason
        : "Your ID and live camera could not be verified. Please retry in good lighting.";
    return NextResponse.json({ message }, { status: upstreamResponse.status >= 500 ? 503 : 400 });
  }

  const faceMatchScore = Number(result.face_match_score);
  const livenessScore = Number(result.liveness_score);
  if (
    !Number.isInteger(faceMatchScore) ||
    faceMatchScore < 80 ||
    faceMatchScore > 100 ||
    !Number.isInteger(livenessScore) ||
    livenessScore < 50 ||
    livenessScore > 100 ||
    result.face_match_status !== "verified" ||
    result.liveness_status !== "verified"
  ) {
    return NextResponse.json({ message: "The ID-to-face match or live-presence check did not pass. Please retry." }, { status: 400 });
  }

  const idImageSha256 = createHash("sha256").update(Buffer.from(await idImage.arrayBuffer())).digest("hex");
  const token = await signIdentityResult({
    email,
    idImageSha256,
    faceMatchScore,
    livenessScore,
    userId,
    context: context as "registration" | "document_request",
  });

  return NextResponse.json({
    message: "Your ID and live face passed the secure verification checks.",
    faceMatchScore,
    livenessScore,
    verificationToken: token,
  });
}
