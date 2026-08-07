import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { isAdmin } from "@/lib/admin-auth";

const NUM = ["price_usd", "capacity_morning", "capacity_afternoon"] as const;
const TXT = [
  "title", "tagline", "description", "teacher",
  "morning_start", "morning_end", "afternoon_start", "afternoon_end",
] as const;

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!isAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const patch: Record<string, unknown> = {};

  for (const k of NUM) {
    if (body[k] !== undefined && body[k] !== null && body[k] !== "") {
      const n = Number(body[k]);
      if (!Number.isFinite(n) || n < 0)
        return NextResponse.json({ error: `Valor inválido en ${k}` }, { status: 400 });
      patch[k] = k === "price_usd" ? Math.round(n * 100) / 100 : Math.floor(n);
    }
  }
  for (const k of TXT) if (typeof body[k] === "string") patch[k] = body[k].slice(0, 900);
  if (typeof body.is_active === "boolean") patch.is_active = body.is_active;
  if (Array.isArray(body.includes))
    patch.includes = body.includes.map((s: unknown) => String(s).slice(0, 160)).slice(0, 12);

  if (Object.keys(patch).length === 0)
    return NextResponse.json({ error: "Nada que actualizar" }, { status: 400 });

  const { error } = await db().from("days").update(patch).eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
