import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffApi } from "@/lib/admin-auth";

const announcementSchema = z.object({
  title: z.string().trim().min(1).max(255),
  content: z.string().trim().min(1).max(10000),
  category: z.enum(["general", "health", "livelihood", "event", "advisory", "services"]),
});
const idSchema = z.object({ id: z.coerce.number().int().positive() });

export async function GET() {
  const guard = await requireStaffApi();
  if (!guard.actor) return guard.response;
  const { data, error } = await guard.actor.admin
    .from("announcements")
    .select("id, title, content, category, status, created_by, created_at, updated_at")
    .order("id", { ascending: false });
  if (error) {
    console.error("Could not load staff announcements.", error);
    return NextResponse.json({ message: "Announcements could not be loaded." }, { status: 503 });
  }

  const authorIds = [...new Set((data || []).map((item) => item.created_by).filter((id): id is string => Boolean(id)))];
  const authorsResult = authorIds.length
    ? await guard.actor.admin.from("staff_profiles").select("id, full_name").in("id", authorIds)
    : { data: [], error: null };
  if (authorsResult.error) {
    console.error("Could not load announcement author names.", authorsResult.error);
    return NextResponse.json({ message: "Announcement details could not be loaded." }, { status: 503 });
  }
  const authors = new Map((authorsResult.data || []).map((author) => [author.id, author.full_name]));
  return NextResponse.json({
    announcements: (data || []).map((item) => ({
      ...item,
      created_by_name: item.created_by ? authors.get(item.created_by) || "Barangay Staff" : "Barangay Staff",
    })),
  });
}

export async function POST(request: Request) {
  const guard = await requireStaffApi();
  if (!guard.actor) return guard.response;
  const parsed = announcementSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter an announcement title, content, and category." }, { status: 400 });
  }
  const now = new Date().toISOString();
  const { data, error } = await guard.actor.admin
    .from("announcements")
    .insert({
      ...parsed.data,
      status: "published",
      created_by: guard.actor.user.id,
      updated_at: now,
    })
    .select("id")
    .single();
  if (error) {
    console.error("Could not publish an announcement.", error);
    return NextResponse.json({ message: "Announcement could not be published." }, { status: 503 });
  }
  return NextResponse.json({ message: "Announcement published.", id: data.id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const guard = await requireStaffApi();
  if (!guard.actor) return guard.response;
  const parsed = z.object({ id: z.coerce.number().int().positive() }).merge(announcementSchema)
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter an announcement title, content, and category." }, { status: 400 });
  }
  const { data, error } = await guard.actor.admin
    .from("announcements")
    .update({ title: parsed.data.title, content: parsed.data.content, category: parsed.data.category, updated_at: new Date().toISOString() })
    .eq("id", parsed.data.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not update an announcement.", error);
    return NextResponse.json({ message: "Announcement could not be updated." }, { status: 503 });
  }
  if (!data) return NextResponse.json({ message: "Announcement not found." }, { status: 404 });
  return NextResponse.json({ message: "Announcement updated." });
}

export async function DELETE(request: Request) {
  const guard = await requireStaffApi();
  if (!guard.actor) return guard.response;
  const parsed = idSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Choose an announcement to delete." }, { status: 400 });
  const { data, error } = await guard.actor.admin
    .from("announcements")
    .delete()
    .eq("id", parsed.data.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Could not delete an announcement.", error);
    return NextResponse.json({ message: "Announcement could not be deleted." }, { status: 503 });
  }
  if (!data) return NextResponse.json({ message: "Announcement not found." }, { status: 404 });
  return NextResponse.json({ message: "Announcement deleted." });
}
