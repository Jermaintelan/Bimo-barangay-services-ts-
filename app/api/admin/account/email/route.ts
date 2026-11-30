import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStaffApi } from "@/lib/admin-auth";

const emailSchema = z.object({
  email: z.email().transform((value) => value.trim().toLowerCase()),
});

export async function PATCH(request: Request) {
  const guard = await requireStaffApi({ adminOnly: true });
  if (!guard.actor) return guard.response;
  const parsed = emailSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Enter a valid new Master Admin email." }, { status: 400 });
  const oldEmail = guard.actor.user.email;
  if (!oldEmail) return NextResponse.json({ message: "The current staff account does not have an email address." }, { status: 400 });

  const { error: authError } = await guard.actor.admin.auth.admin.updateUserById(guard.actor.user.id, {
    email: parsed.data.email,
    email_confirm: true,
  });
  if (authError) {
    console.error("Could not update the Master Admin email.", authError);
    return NextResponse.json({ message: "The email is already in use or could not be updated." }, { status: 409 });
  }
  const { error: profileError } = await guard.actor.admin
    .from("staff_profiles")
    .update({ email: parsed.data.email })
    .eq("id", guard.actor.user.id);
  if (profileError) {
    const { error: rollbackError } = await guard.actor.admin.auth.admin.updateUserById(guard.actor.user.id, {
      email: oldEmail,
      email_confirm: true,
    });
    if (rollbackError) console.error("Could not roll back the Master Admin email after profile update failed.", rollbackError);
    console.error("Could not save the Master Admin email in staff profiles.", profileError);
    return NextResponse.json({ message: "The email could not be saved to the staff profile." }, { status: 503 });
  }
  return NextResponse.json({ message: "Master Admin email updated. Use the new address for the next security code." });
}
