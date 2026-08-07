import { db } from "./supabase";
import type { Day, Pkg, DayWithAvailability } from "./types";

export async function getDays(includeInactive = false): Promise<Day[]> {
  const q = db().from("days").select("*").order("sort_order");
  const { data, error } = includeInactive ? await q : await q.eq("is_active", true);
  if (error) throw new Error(error.message);
  return (data ?? []).map((d) => ({ ...d, price_usd: Number(d.price_usd) })) as Day[];
}

export async function getPackages(includeInactive = false): Promise<Pkg[]> {
  const q = db().from("packages").select("*").order("sort_order");
  const { data, error } = includeInactive ? await q : await q.eq("is_active", true);
  if (error) throw new Error(error.message);
  return (data ?? []).map((p) => ({ ...p, price_usd: Number(p.price_usd) })) as Pkg[];
}

/** Cupos ya tomados por día y turno (inscripciones no canceladas). */
export async function getTaken() {
  const { data, error } = await db()
    .from("children")
    .select("day_slugs, shift, registrations!inner(status)");
  if (error) throw new Error(error.message);

  const taken: Record<string, { manana: number; tarde: number }> = {};
  for (const row of (data ?? []) as any[]) {
    if (row.registrations?.status === "cancelado") continue;
    for (const slug of row.day_slugs ?? []) {
      taken[slug] ??= { manana: 0, tarde: 0 };
      if (row.shift === "manana") taken[slug].manana++;
      else taken[slug].tarde++;
    }
  }
  return taken;
}

export async function getCatalog(): Promise<{
  days: DayWithAvailability[];
  packages: Pkg[];
}> {
  const [days, packages, taken] = await Promise.all([
    getDays(),
    getPackages(),
    getTaken(),
  ]);

  const withAvail: DayWithAvailability[] = days.map((d) => {
    const t = taken[d.slug] ?? { manana: 0, tarde: 0 };
    const leftM = Math.max(0, d.capacity_morning - t.manana);
    const leftT = Math.max(0, d.capacity_afternoon - t.tarde);
    return {
      ...d,
      taken_manana: t.manana,
      taken_tarde: t.tarde,
      left_manana: leftM,
      left_tarde: leftT,
      soldout: leftM === 0 && leftT === 0,
    };
  });

  return { days: withAvail, packages };
}
