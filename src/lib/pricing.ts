import type { Day, Pkg } from "./types";

/* ============================================================
   REGLAS DE PRECIO  ·  cámbialas aquí y aplican en todo el sitio
   ============================================================ */
export const RULES = {
  /** Mínimo de talleres que debe tomar cada niño. */
  minDaysPerChild: 2,

  /** Plan económico: descuento si el niño toma muchos días. */
  volumeMinDays: 4,
  volumePercent: 5,

  /** Descuento por hermanos: se aplica a CADA niño cuando hay 2 o más. */
  siblingMinChildren: 2,
  siblingPercent: 5,
} as const;

const r2 = (n: number) => Math.round(n * 100) / 100;

export type PricedChild = {
  /** Precio de lista: suma de los días elegidos, sin ningún descuento. */
  base: number;
  /** Nombre del paquete aplicado, si aplicó alguno. */
  packageName: string | null;
  /** Cuánto bajó el precio por aplicar el paquete. */
  packageAmount: number;
  /** Subtotal después del paquete, antes de los descuentos porcentuales. */
  afterPackage: number;
  /** Plan económico (4+ días). */
  volumePercent: number;
  volumeAmount: number;
  /** Descuento por hermanos (2+ niños). */
  siblingPercent: number;
  siblingAmount: number;
  /** Suma de todos los descuentos. */
  discount: number;
  /** Lo que se paga por este niño. */
  total: number;
  /** Igual a discount; nombre cómodo para la interfaz. */
  savings: number;
  /** Porcentaje total de descuento aplicado (0, 5 o 10). */
  percent: number;
  dayCount: number;
};

export function emptyPriced(): PricedChild {
  return {
    base: 0, packageName: null, packageAmount: 0, afterPackage: 0,
    volumePercent: 0, volumeAmount: 0, siblingPercent: 0, siblingAmount: 0,
    discount: 0, total: 0, savings: 0, percent: 0, dayCount: 0,
  };
}

/**
 * Precio de UN niño.
 *
 * Orden de cálculo:
 *   1. Suma de los días elegidos (precio de lista).
 *   2. Si aplica un paquete, se usa el precio del paquete + los días extra.
 *   3. Sobre ese monto se descuentan los porcentajes:
 *        · plan económico (4+ días) — solo si NO se aplicó un paquete,
 *          porque el paquete ya trae su propio precio especial.
 *        · hermanos (2+ niños en la misma inscripción).
 *      Los porcentajes se suman entre sí (5% + 5% = 10%).
 */
export function priceChild(
  slugs: string[],
  days: Day[],
  packages: Pkg[],
  opts: { siblings?: boolean } = {}
): PricedChild {
  const bySlug = new Map(days.map((d) => [d.slug, d]));
  const chosen = Array.from(new Set(slugs.filter((s) => bySlug.has(s))));
  const base = r2(chosen.reduce((sum, s) => sum + Number(bySlug.get(s)!.price_usd), 0));

  if (chosen.length === 0) return emptyPriced();

  // --- 1. Mejor paquete aplicable ---
  let packageName: string | null = null;
  let afterPackage = base;

  for (const p of packages) {
    if (!p.is_active || p.day_slugs.length === 0) continue;
    if (!p.day_slugs.every((s) => chosen.includes(s))) continue;
    const extras = chosen.filter((s) => !p.day_slugs.includes(s));
    const candidate = r2(
      Number(p.price_usd) +
        extras.reduce((sum, s) => sum + Number(bySlug.get(s)!.price_usd), 0)
    );
    if (candidate < afterPackage) {
      afterPackage = candidate;
      packageName = p.name;
    }
  }
  const packageAmount = r2(base - afterPackage);

  // --- 2. Descuentos porcentuales ---
  const volumePercent =
    !packageName && chosen.length >= RULES.volumeMinDays ? RULES.volumePercent : 0;
  const siblingPercent = opts.siblings ? RULES.siblingPercent : 0;

  const volumeAmount = r2((afterPackage * volumePercent) / 100);
  const siblingAmount = r2((afterPackage * siblingPercent) / 100);

  const total = r2(afterPackage - volumeAmount - siblingAmount);
  const discount = r2(base - total);

  return {
    base,
    packageName,
    packageAmount,
    afterPackage,
    volumePercent,
    volumeAmount,
    siblingPercent,
    siblingAmount,
    discount,
    total,
    savings: discount,
    percent: volumePercent + siblingPercent,
    dayCount: chosen.length,
  };
}

export type PricedOrder = {
  children: PricedChild[];
  /** Suma de los precios de lista de todos los niños. */
  base: number;
  /** Suma de todos los descuentos. */
  discount: number;
  /** Total final a pagar. */
  total: number;
  siblingApplies: boolean;
  volumeApplies: boolean;
  packageApplies: boolean;
};

/** Precio de una inscripción completa (uno o varios niños). */
export function priceOrder(
  childrenSlugs: string[][],
  days: Day[],
  packages: Pkg[]
): PricedOrder {
  const withDays = childrenSlugs.filter((s) => s.length > 0);
  const siblings = withDays.length >= RULES.siblingMinChildren;

  const children = childrenSlugs.map((slugs) =>
    priceChild(slugs, days, packages, { siblings })
  );

  return {
    children,
    base: r2(children.reduce((s, c) => s + c.base, 0)),
    discount: r2(children.reduce((s, c) => s + c.discount, 0)),
    total: r2(children.reduce((s, c) => s + c.total, 0)),
    siblingApplies: siblings,
    volumeApplies: children.some((c) => c.volumePercent > 0),
    packageApplies: children.some((c) => c.packageName !== null),
  };
}

/** Ahorro que ofrece un paquete frente a comprar sus días por separado. */
export function packageSavings(p: Pkg, days: Day[]) {
  const bySlug = new Map(days.map((d) => [d.slug, d]));
  const full = p.day_slugs.reduce(
    (s, slug) => s + Number(bySlug.get(slug)?.price_usd ?? 0),
    0
  );
  return r2(full - Number(p.price_usd));
}

/** ¿Cumple este niño el mínimo de días? */
export const meetsMinDays = (slugs: string[]) => slugs.length >= RULES.minDaysPerChild;

/** Cuántos días le faltan para alcanzar el plan económico. */
export const daysToVolume = (slugs: string[]) =>
  Math.max(0, RULES.volumeMinDays - slugs.length);
