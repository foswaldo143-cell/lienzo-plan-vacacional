"use client";

import { usdExact } from "@/lib/format";
import type { PricedChild, PricedOrder } from "@/lib/pricing";

/* ------------------------------------------------------------------
   Precio grande para las barras oscuras del fondo de la pantalla.
   Si hay descuento: tacha el precio de lista y destaca el nuevo monto
   con un halo dorado + la etiqueta de ahorro.
   ------------------------------------------------------------------ */
export function BarPrice({
  base,
  total,
  percent,
  caption,
}: {
  base: number;
  total: number;
  percent?: number;
  caption?: string;
}) {
  const saving = Math.round((base - total) * 100) / 100;
  const hasDiscount = saving > 0.009;

  if (!hasDiscount) {
    return (
      <div>
        {caption && <div className="text-[12px] font-semibold text-cream/60">{caption}</div>}
        <div className="font-display text-[24px] font-700 leading-tight text-cream">
          {usdExact(total)}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-1.5">
        <span className="relative inline-flex items-center rounded-full bg-gradient-to-r from-gold to-gold-light px-2 py-[3px] text-[10.5px] font-800 uppercase tracking-[0.06em] text-[#4a3308]">
          <span className="absolute inset-0 animate-shimmer rounded-full bg-[linear-gradient(110deg,transparent_35%,rgba(255,255,255,.75)_50%,transparent_65%)] bg-[length:200%_100%]" />
          <span className="relative">
            {percent ? `−${percent}% · ` : ""}ahorras {usdExact(saving)}
          </span>
        </span>
      </div>
      <div className="mt-0.5 flex items-baseline gap-2">
        <span className="font-display text-[15px] font-600 leading-none text-cream/45 line-through decoration-terracota-light/80 decoration-[2px]">
          {usdExact(base)}
        </span>
        <span className="font-display text-[27px] font-700 leading-none text-cream drop-shadow-[0_0_14px_rgba(210,162,76,0.55)]">
          {usdExact(total)}
        </span>
      </div>
      {caption && <div className="text-[11.5px] font-semibold text-cream/55">{caption}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------
   Bloque de total para tarjetas claras (resumen y confirmación).
   ------------------------------------------------------------------ */
export function TotalBlock({
  base,
  total,
  right,
}: {
  base: number;
  total: number;
  right?: React.ReactNode;
}) {
  const saving = Math.round((base - total) * 100) / 100;
  const hasDiscount = saving > 0.009;

  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <div className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink-faint">
          Total a pagar
        </div>
        {hasDiscount && (
          <div className="mt-1 font-display text-[17px] font-600 leading-none text-ink-faint line-through decoration-terracota/70 decoration-[2px]">
            {usdExact(base)}
          </div>
        )}
        <div
          className={`font-display font-700 leading-none text-ink ${
            hasDiscount ? "mt-1 text-[40px]" : "text-[38px]"
          }`}
        >
          {usdExact(total)}
        </div>
        {hasDiscount && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-gold/25 to-gold-light/40 px-3 py-1.5 text-[12.5px] font-800 text-gold-dark">
            <svg viewBox="0 0 24 24" style={{ height: 14, width: 14 }} fill="currentColor">
              <path d="M12 2l2.4 6.2L21 9l-4.8 4.3L17.6 20 12 16.8 6.4 20l1.4-6.7L3 9l6.6-.8L12 2z" />
            </svg>
            Te ahorras {usdExact(saving)}
          </div>
        )}
      </div>
      {right}
    </div>
  );
}

/* ------------------------------------------------------------------
   Líneas del desglose: paquete, plan económico, hermanos.
   ------------------------------------------------------------------ */
export function DiscountLines({
  order,
  className = "",
}: {
  order: PricedOrder;
  className?: string;
}) {
  const pkg = sum(order.children, (c) => c.packageAmount);
  const vol = sum(order.children, (c) => c.volumeAmount);
  const sib = sum(order.children, (c) => c.siblingAmount);
  const volPct = order.children.find((c) => c.volumePercent > 0)?.volumePercent ?? 0;
  const sibPct = order.children.find((c) => c.siblingPercent > 0)?.siblingPercent ?? 0;

  const rows: [string, string, number][] = [];
  if (pkg > 0.009) {
    const name = order.children.find((c) => c.packageName)?.packageName ?? "Paquete";
    rows.push([`Paquete «${name}»`, "", pkg]);
  }
  if (vol > 0.009) rows.push(["Plan económico", `${volPct}% por 4 días o más`, vol]);
  if (sib > 0.009) rows.push(["Descuento por hermanos", `${sibPct}% por cada niño`, sib]);

  if (rows.length === 0) return null;

  return (
    <div className={`space-y-2 ${className}`}>
      {rows.map(([title, sub, amount]) => (
        <div key={title} className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <span className="mt-[3px] grid h-4 w-4 shrink-0 place-items-center rounded-full bg-sage/20">
              <svg viewBox="0 0 24 24" style={{ height: 11, width: 11 }} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" className="text-sage-dark">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </span>
            <div>
              <div className="text-[14px] font-700 leading-tight text-sage-dark">{title}</div>
              {sub && <div className="text-[12px] text-ink-faint">{sub}</div>}
            </div>
          </div>
          <span className="shrink-0 text-[14.5px] font-800 text-sage-dark">
            − {usdExact(amount)}
          </span>
        </div>
      ))}
    </div>
  );
}

function sum<T>(arr: T[], f: (x: T) => number) {
  return Math.round(arr.reduce((s, x) => s + f(x), 0) * 100) / 100;
}

/* ------------------------------------------------------------------
   Anzuelo: "agrega 1 día más y bajas 5%".
   ------------------------------------------------------------------ */
export function DiscountNudge({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-gold/40 bg-gradient-to-r from-gold-light/40 to-cream-100 px-4 py-3">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold text-white">
        <svg viewBox="0 0 24 24" style={{ height: 15, width: 15 }} fill="currentColor">
          <path d="M12 2l2.4 6.2L21 9l-4.8 4.3L17.6 20 12 16.8 6.4 20l1.4-6.7L3 9l6.6-.8L12 2z" />
        </svg>
      </span>
      <p className="text-[13.5px] font-semibold leading-snug text-ink">{text}</p>
    </div>
  );
}
