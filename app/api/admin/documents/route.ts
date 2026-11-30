import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffApi } from "@/lib/admin-auth";

const updateSchema = z.object({
  id: z.coerce.number().int().positive(),
  feeAmount: z.coerce.number().min(0).max(1000000),
  processingTime: z.string().trim().min(1).max(100),
  validity: z.string().trim().max(100).default(""),
  requirements: z.array(z.string().trim().min(1).max(200)).max(30),
  description: z.string().trim().max(2000).optional().default(""),
  status: z.enum(["active", "inactive"]),
});

export async function GET() {
  const guard = await requireStaffApi();
  if (!guard.actor) return guard.response;
  const { data, error } = await guard.actor.admin
    .from("document_types")
    .select("id, code, name, category, icon, fee_amount, is_free, processing_time, validity, description, requirements, status")
    .order("id", { ascending: true });
  if (error) {
    console.error("Could not load document type settings.", error);
    return NextResponse.json({ message: "Document settings could not be loaded." }, { status: 503 });
  }
  return NextResponse.json({ documentTypes: data });
}

export async function PATCH(request: Request) {
  const guard = await requireStaffApi();
  if (!guard.actor) return guard.response;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter valid fee, processing time, requirements, and availability settings." }, { status: 400 });
  }
  const { data, error } = await guard.actor.admin
    .from("document_types")
    .update({
      fee_amount: parsed.data.feeAmount,
      is_free: parsed.data.feeAmount === 0,
      processing_time: parsed.data.processingTime,
      validity: parsed.data.validity,
      requirements: parsed.data.requirements,
      description: parsed.data.description,
      status: parsed.data.status,
    })
    .eq("id", parsed.data.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not update a document type.", error);
    return NextResponse.json({ message: "Document settings could not be saved." }, { status: 503 });
  }
  if (!data) return NextResponse.json({ message: "Document type not found." }, { status: 404 });
  return NextResponse.json({ message: "Document settings saved." });
}
