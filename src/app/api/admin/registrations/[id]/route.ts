import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { isAdmin } from "@/lib/admin-auth";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!isAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const patch: Record<string, unknown> = {};

  if (typeof body.status === "string" && ["pendiente", "pagado", "cancelado"].includes(body.status)) {
    patch.status = body.status;
    patch.paid_at = body.status === "pagado" ? new Date().toISOString() : null;
  }
  if (typeof body.admin_notes === "string") patch.admin_notes = body.admin_notes.slice(0, 600);

  if (Object.keys(patch).length === 0)
    return NextResponse.json({ error: "Nada que actualizar" }, { status: 400 });

  const { error } = await db().from("registrations").update(patch).eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  if (!isAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const { error } = await db().from("registrations").delete().eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
