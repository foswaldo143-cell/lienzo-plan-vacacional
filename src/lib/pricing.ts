import type { Day, Pkg } from "./types";

export type PricedChild = {
  total: number;
  packageName: string | null;
  packagePrice: number;
  extraSlugs: string[];
  savings: number;
};

/**
 * Calcula el precio de un niño según los días que eligió.
 * Si existe un paquete activo cuyos días están TODOS incluidos en la
 * selección, se aplica el precio del paquete + los días sueltos restantes.
 * Si hay varios paquetes aplicables, se elige el que más ahorro genere.
 */
export function priceSelection(
  slugs: string[],
  days: Day[],
  packages: Pkg[]
): PricedChild {
  const byslug = new Map(days.map((d) => [d.slug, d]));
  const chosen = slugs.filter((s) => byslug.has(s));
  const base = chosen.reduce((sum, s) => sum + Number(byslug.get(s)!.price_usd), 0);

  let best: PricedChild = {
    total: base,
    packageName: null,
    packagePrice: 0,
    extraSlugs: chosen,
    savings: 0,
  };

  for (const p of packages) {
    if (!p.is_active || p.day_slugs.length === 0) continue;
    const covers = p.day_slugs.every((s) => chosen.includes(s));
    if (!covers) continue;
    const extras = chosen.filter((s) => !p.day_slugs.includes(s));
    const extrasTotal = extras.reduce(
      (sum, s) => sum + Number(byslug.get(s)!.price_usd),
      0
    );
    const total = Number(p.price_usd) + extrasTotal;
    if (total < best.total) {
      best = {
        total,
        packageName: p.name,
        packagePrice: Number(p.price_usd),
        extraSlugs: extras,
        savings: Math.round((base - total) * 100) / 100,
      };
    }
  }
  return best;
}

/** Ahorro que ofrece un paquete frente a comprar sus días por separado. */
export function packageSavings(p: Pkg, days: Day[]) {
  const byslug = new Map(days.map((d) => [d.slug, d]));
  const full = p.day_slugs.reduce(
    (s, slug) => s + Number(byslug.get(slug)?.price_usd ?? 0),
    0
  );
  return Math.round((full - Number(p.price_usd)) * 100) / 100;
}
