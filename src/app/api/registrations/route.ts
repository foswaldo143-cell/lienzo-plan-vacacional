import { NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { getDays, getPackages, getTaken } from "@/lib/data";
import { priceOrder, RULES } from "@/lib/pricing";
import { shiftForAge } from "@/lib/format";

type InChild = { full_name: string; age: number; allergies?: string; day_slugs: string[] };
type Body = {
  guardian_name: string;
  dropoff_name: string;
  pickup_name: string;
  phone_1: string;
  phone_2: string;
  notes?: string;
  children: InChild[];
};

const clean = (v: unknown, max = 160) =>
  String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

function makeCode() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return `LZ-${s}`;
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Datos inválidos." }, { status: 400 });
  }

  const guardian_name = clean(body.guardian_name, 90);
  const dropoff_name = clean(body.dropoff_name, 90);
  const pickup_name = clean(body.pickup_name, 90);
  const phone_1 = clean(body.phone_1, 30);
  const phone_2 = clean(body.phone_2, 30);
  const notes = clean(body.notes, 400) || null;

  if (!guardian_name || !dropoff_name || !pickup_name || !phone_1 || !phone_2) {
    return NextResponse.json(
      { error: "Faltan datos obligatorios del representante." },
      { status: 400 }
    );
  }
  if (!Array.isArray(body.children) || body.children.length === 0) {
    return NextResponse.json({ error: "Agrega al menos un niño." }, { status: 400 });
  }
  if (body.children.length > 6) {
    return NextResponse.json({ error: "Máximo 6 niños por inscripción." }, { status: 400 });
  }

  const [days, packages, taken] = await Promise.all([getDays(), getPackages(), getTaken()]);
  const bySlug = new Map(days.map((d) => [d.slug, d]));

  // --- Normalizar y precificar en el servidor (nunca confiar en el cliente) ---
  const parsed: {
    full_name: string;
    age: number;
    shift: "manana" | "tarde";
    allergies: string | null;
    day_slugs: string[];
  }[] = [];

  for (const c of body.children) {
    const full_name = clean(c.full_name, 90);
    const age = Math.floor(Number(c.age));
    if (!full_name) return NextResponse.json({ error: "Falta el nombre de un niño." }, { status: 400 });
    if (!Number.isFinite(age) || age < 4 || age > 17)
      return NextResponse.json({ error: `La edad de ${full_name} no es válida.` }, { status: 400 });

    const slugs = Array.from(new Set((c.day_slugs ?? []).filter((s) => bySlug.has(s))));
    if (slugs.length < RULES.minDaysPerChild)
      return NextResponse.json(
        {
          error: `${full_name} debe estar inscrito en ${RULES.minDaysPerChild} talleres como mínimo.`,
        },
        { status: 400 }
      );

    parsed.push({
      full_name,
      age,
      shift: shiftForAge(age),
      allergies: clean(c.allergies, 240) || null,
      day_slugs: slugs.sort(
        (a, b) => (bySlug.get(a)!.sort_order ?? 0) - (bySlug.get(b)!.sort_order ?? 0)
      ),
    });
  }

  // Precios y descuentos calculados en el servidor
  const order = priceOrder(parsed.map((c) => c.day_slugs), days, packages);

  const rows = parsed.map((c, i) => {
    const pr = order.children[i];
    return {
      ...c,
      package_name: pr.packageName,
      base_usd: pr.base,
      discount_usd: pr.discount,
      discount_percent: pr.percent,
      subtotal_usd: pr.total,
    };
  });

  // --- Validar cupos ---
  const need: Record<string, { manana: number; tarde: number }> = {};
  for (const r of rows)
    for (const s of r.day_slugs) {
      need[s] ??= { manana: 0, tarde: 0 };
      need[s][r.shift]++;
    }

  for (const [slug, n] of Object.entries(need)) {
    const d = bySlug.get(slug)!;
    const t = taken[slug] ?? { manana: 0, tarde: 0 };
    if (n.manana > d.capacity_morning - t.manana)
      return NextResponse.json(
        { error: `Ya no quedan cupos suficientes en el turno de la mañana del ${d.weekday_label} (${d.tagline}).` },
        { status: 409 }
      );
    if (n.tarde > d.capacity_afternoon - t.tarde)
      return NextResponse.json(
        { error: `Ya no quedan cupos suficientes en el turno de la tarde del ${d.weekday_label} (${d.tagline}).` },
        { status: 409 }
      );
  }

  const supabase = db();

  // --- Insertar con código único ---
  let code = "";
  let regId = "";
  for (let attempt = 0; attempt < 5; attempt++) {
    code = makeCode();
    const { data, error } = await supabase
      .from("registrations")
      .insert({
        code,
        guardian_name,
        dropoff_name,
        pickup_name,
        phone_1,
        phone_2,
        notes,
        base_usd: order.base,
        discount_usd: order.discount,
        total_usd: order.total,
        status: "pendiente",
      })
      .select("id")
      .single();
    if (!error && data) {
      regId = data.id;
      break;
    }
    if (error && !/duplicate|unique/i.test(error.message)) {
      return NextResponse.json({ error: "No se pudo guardar la inscripción." }, { status: 500 });
    }
  }
  if (!regId) return NextResponse.json({ error: "No se pudo guardar la inscripción." }, { status: 500 });

  const { error: cErr } = await supabase
    .from("children")
    .insert(rows.map((r) => ({ ...r, registration_id: regId })));

  if (cErr) {
    await supabase.from("registrations").delete().eq("id", regId);
    return NextResponse.json({ error: "No se pudieron guardar los datos de los niños." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, code, total_usd: order.total });
}
