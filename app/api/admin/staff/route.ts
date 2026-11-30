import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffApi } from "@/lib/admin-auth";

const createSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  email: z.email().transform((value) => value.trim().toLowerCase()),
  password: z.string().min(8).max(128),
  role: z.enum(["admin", "staff"]),
});
const changeSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status"), id: z.string().uuid(), status: z.enum(["active", "disabled"]) }),
  z.object({ action: z.literal("password"), id: z.string().uuid(), password: z.string().min(6).max(128) }),
  z.object({ action: z.literal("delete"), id: z.string().uuid() }),
]);

export async function GET() {
  const guard = await requireStaffApi({ adminOnly: true });
  if (!guard.actor) return guard.response;
  const { data, error } = await guard.actor.admin
    .from("staff_profiles")
    .select("id, email, full_name, role, status, last_login")
    .order("full_name", { ascending: true });
  if (error) {
    console.error("Could not load staff accounts.", error);
    return NextResponse.json({ message: "Staff accounts could not be loaded." }, { status: 503 });
  }
  return NextResponse.json({ staff: data });
}

export async function POST(request: Request) {
  const guard = await requireStaffApi({ adminOnly: true });
  if (!guard.actor) return guard.response;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter a name, valid email, password of at least 8 characters, and role." }, { status: 400 });
  }

  const { data: authData, error: createError } = await guard.actor.admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { full_name: parsed.data.fullName },
  });
  if (createError || !authData.user) {
    console.error("Could not create staff authentication account.", createError);
    return NextResponse.json({ message: "Staff account could not be created. Check that the email is not already registered." }, { status: 409 });
  }

  const { error: profileError } = await guard.actor.admin.from("staff_profiles").insert({
    id: authData.user.id,
    email: parsed.data.email,
    full_name: parsed.data.fullName,
    role: parsed.data.role,
    status: "active",
  });
  if (profileError) {
    const { error: rollbackError } = await guard.actor.admin.auth.admin.deleteUser(authData.user.id);
    if (rollbackError) console.error("Could not remove a partially created staff auth account.", rollbackError);
    console.error("Could not create the staff profile.", profileError);
    return NextResponse.json({ message: "Staff profile could not be created. No staff account was added." }, { status: 503 });
  }
  return NextResponse.json({ message: `${parsed.data.role === "admin" ? "Master Admin" : "Staff"} account created.` }, { status: 201 });
}

export async function PATCH(request: Request) {
  const guard = await requireStaffApi({ adminOnly: true });
  if (!guard.actor) return guard.response;
  const parsed = changeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Choose a valid staff account action." }, { status: 400 });
  if (parsed.data.id === guard.actor.user.id) {
    return NextResponse.json({ message: "You cannot change or remove your own active staff account here." }, { status: 400 });
  }
  const { data: target, error: targetError } = await guard.actor.admin
    .from("staff_profiles")
    .select("id, role")
    .eq("id", parsed.data.id)
    .maybeSingle();
  if (targetError) {
    console.error("Could not load the staff account to update.", targetError);
    return NextResponse.json({ message: "Staff account could not be loaded." }, { status: 503 });
  }
  if (!target || target.role !== "staff") {
    return NextResponse.json({ message: "Only Staff Officer accounts can be changed here." }, { status: 403 });
  }

  if (parsed.data.action === "delete") {
    const { error } = await guard.actor.admin.auth.admin.deleteUser(parsed.data.id);
    if (error) {
      console.error("Could not delete a staff account.", error);
      return NextResponse.json({ message: "Staff account could not be deleted." }, { status: 503 });
    }
    return NextResponse.json({ message: "Staff account deleted." });
  }
  if (parsed.data.action === "status") {
    const { error } = await guard.actor.admin.from("staff_profiles").update({ status: parsed.data.status }).eq("id", parsed.data.id);
    if (error) {
      console.error("Could not update staff account status.", error);
      return NextResponse.json({ message: "Staff account status could not be updated." }, { status: 503 });
    }
    return NextResponse.json({ message: `Staff account marked ${parsed.data.status}.` });
  }
  const { error } = await guard.actor.admin.auth.admin.updateUserById(parsed.data.id, { password: parsed.data.password });
  if (error) {
    console.error("Could not update a staff account password.", error);
    return NextResponse.json({ message: "Staff password could not be updated." }, { status: 503 });
  }
  return NextResponse.json({ message: "Staff password updated." });
}
