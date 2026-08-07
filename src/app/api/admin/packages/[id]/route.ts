import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { isAdmin } from "@/lib/admin-auth";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!isAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const patch: Record<string, unknown> = {};

  if (typeof b.name === "string" && b.name.trim()) patch.name = b.name.trim().slice(0, 90);
  if (typeof b.description === "string") patch.description = b.description.slice(0, 300) || null;
  if (typeof b.badge === "string") patch.badge = b.badge.slice(0, 30) || null;
  if (b.price_usd !== undefined && b.price_usd !== "") {
    const n = Number(b.price_usd);
    if (!Number.isFinite(n) || n < 0)
      return NextResponse.json({ error: "Precio inválido" }, { status: 400 });
    patch.price_usd = Math.round(n * 100) / 100;
  }
  if (Array.isArray(b.day_slugs)) patch.day_slugs = b.day_slugs.map(String);
  if (typeof b.is_active === "boolean") patch.is_active = b.is_active;

  if (Object.keys(patch).length === 0)
    return NextResponse.json({ error: "Nada que actualizar" }, { status: 400 });

  const { error } = await db().from("packages").update(patch).eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  if (!isAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const { error } = await db().from("packages").delete().eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
