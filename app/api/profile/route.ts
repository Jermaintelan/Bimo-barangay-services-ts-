import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServer } from "@/lib/supabase/server";
import { supabaseConfigurationResponse } from "@/lib/supabase/errors";

const profileSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  middleName: z.string().trim().max(80).default(""),
  lastName: z.string().trim().min(1).max(80),
  suffix: z.string().trim().max(20).default(""),
  birthplace: z.string().trim().max(120).default(""),
  gender: z.string().trim().min(1).max(30),
  civilStatus: z.string().trim().min(1).max(30),
  nationality: z.string().trim().min(1).max(60),
  religion: z.string().trim().max(80).default(""),
  streetAddress: z.string().trim().min(1).max(180),
  barangay: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  province: z.string().trim().min(1).max(100),
  zipCode: z.string().trim().max(12).default(""),
  homePhone: z.string().trim().max(30).default(""),
  mobilePhone: z.string().trim().min(1).max(30),
  employmentStatus: z.enum(["unemployed", "student", "employed"]),
  occupation: z.string().trim().max(100).default(""),
});

export async function PATCH(request: Request) {
  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Review the required profile fields and try again." }, { status: 400 });
  }

  const phoneDigits = parsed.data.mobilePhone.replace(/\D/g, "");
  if (!/^09\d{9}$/.test(phoneDigits)) {
    return NextResponse.json({ message: "Enter a valid Philippine mobile number beginning with 09." }, { status: 400 });
  }
  if (parsed.data.employmentStatus === "employed" && !parsed.data.occupation) {
    return NextResponse.json({ message: "Occupation is required for employed residents." }, { status: 400 });
  }

  let supabase;
  try {
    supabase = await createSupabaseServer();
  } catch (error) {
    return supabaseConfigurationResponse(error);
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) {
    console.error("Could not verify the resident before updating their profile.", authError);
    return NextResponse.json({ message: "Your session could not be verified. Please sign in again." }, { status: 401 });
  }
  if (!authData.user) {
    return NextResponse.json({ message: "Sign in to update your profile." }, { status: 401 });
  }

  const { data: updatedProfile, error: updateError } = await supabase
    .from("resident_profiles")
    .update({
      first_name: parsed.data.firstName,
      middle_name: parsed.data.middleName || null,
      last_name: parsed.data.lastName,
      suffix: parsed.data.suffix || null,
      birthplace: parsed.data.birthplace || null,
      gender: parsed.data.gender,
      civil_status: parsed.data.civilStatus,
      nationality: parsed.data.nationality,
      religion: parsed.data.religion || null,
      street_address: parsed.data.streetAddress,
      barangay: parsed.data.barangay,
      city: parsed.data.city,
      province: parsed.data.province,
      zip_code: parsed.data.zipCode || null,
      home_phone: parsed.data.homePhone || null,
      mobile_phone: `${phoneDigits.slice(0, 4)}-${phoneDigits.slice(4, 7)}-${phoneDigits.slice(7)}`,
      employment_status: parsed.data.employmentStatus,
      occupation: parsed.data.employmentStatus === "employed" ? parsed.data.occupation : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", authData.user.id)
    .select("id")
    .maybeSingle();

  if (updateError) {
    console.error("Could not update the resident profile.", updateError);
    return NextResponse.json({ message: "Your profile could not be saved. Please try again." }, { status: 503 });
  }
  if (!updatedProfile) {
    return NextResponse.json({ message: "Resident profile not found." }, { status: 404 });
  }

  return NextResponse.json({ message: "Your profile has been updated." });
}
