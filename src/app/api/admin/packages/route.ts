import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { isAdmin } from "@/lib/admin-auth";

export async function POST(req: Request) {
  if (!isAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const b = await req.json().catch(() => ({}));

  const name = String(b.name ?? "").trim().slice(0, 90);
  const price = Number(b.price_usd);
  const day_slugs: string[] = Array.isArray(b.day_slugs) ? b.day_slugs.map(String) : [];

  if (!name) return NextResponse.json({ error: "Ponle un nombre al paquete." }, { status: 400 });
  if (!Number.isFinite(price) || price < 0)
    return NextResponse.json({ error: "El precio no es válido." }, { status: 400 });
  if (day_slugs.length < 2)
    return NextResponse.json({ error: "Un paquete debe incluir al menos 2 días." }, { status: 400 });

  const { error } = await db().from("packages").insert({
    name,
    description: String(b.description ?? "").trim().slice(0, 300) || null,
    badge: String(b.badge ?? "").trim().slice(0, 30) || null,
    price_usd: Math.round(price * 100) / 100,
    day_slugs,
    is_active: b.is_active !== false,
    sort_order: Number(b.sort_order) || 1,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
