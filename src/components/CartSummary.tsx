"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useCart } from "./CartProvider";
import { accent, DayGlyph } from "./accents";
import { priceOrder, RULES, daysToVolume } from "@/lib/pricing";
import { usdExact } from "@/lib/format";
import { BarPrice, TotalBlock, DiscountLines, DiscountNudge } from "./PriceTag";
import type { DayWithAvailability, Pkg } from "@/lib/types";

export function CartSummary({ days, packages }: { days: DayWithAvailability[]; packages: Pkg[] }) {
  const { slugs, kids, setKids, remove, ready } = useCart();

  const chosen = useMemo(
    () => days.filter((d) => slugs.includes(d.slug)).sort((a, b) => a.sort_order - b.sort_order),
    [days, slugs]
  );
  const order = useMemo(
    () => priceOrder(Array.from({ length: Math.max(1, kids) }, () => slugs), days, packages),
    [slugs, kids, days, packages]
  );

  if (!ready) return <div className="h-40 animate-pulse rounded-xl2 bg-cream-100" />;

  if (chosen.length === 0) {
    return (
      <div className="card p-8 text-center animate-fade-up">
        <div className="mx-auto text-terracota/60">
          <DayGlyph slug="lienzo" className="mx-auto h-16 w-16" />
        </div>
        <h2 className="mt-3 font-display text-[23px] font-700 text-ink">
          Todavía no has elegido ningún día
        </h2>
        <p className="mt-2 text-[14.5px] text-ink-soft">
          Vuelve al catálogo y marca los talleres que quieras para tu hijo.
        </p>
        <Link href="/" className="btn-primary mt-6 w-full">Ver los talleres</Link>
      </div>
    );
  }

  const falta = RULES.minDaysPerChild - chosen.length;
  const enough = falta <= 0;
  const faltanVolumen = daysToVolume(slugs);
  const perChild = order.children[0];

  return (
    <>
      <div className="animate-fade-up">
        <p className="eyebrow">Talleres seleccionados</p>
        <h2 className="mt-1.5 font-display text-[27px] font-700 leading-tight text-ink">
          {chosen.length === 1 ? "1 taller" : `${chosen.length} talleres`} para tu artista
        </h2>
      </div>

      <ul className="mt-4 space-y-2.5">
        {chosen.map((d, i) => {
          const a = accent(d.accent);
          return (
            <li
              key={d.id}
              className="card flex items-center gap-3.5 p-4 animate-fade-up"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${a.bg} ${a.text}`}>
                <DayGlyph slug={d.slug} className="h-7 w-7" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[12px] font-bold uppercase tracking-wider text-ink-faint">
                  {d.weekday_label} de agosto
                </div>
                <div className="truncate text-[15.5px] font-800 leading-snug text-ink">{d.tagline}</div>
                <div className="truncate text-[12.5px] text-ink-soft">
                  Mañana {d.morning_start}–{d.morning_end} · Tarde {d.afternoon_start}–{d.afternoon_end}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-[15.5px] font-800 text-ink">{usdExact(d.price_usd)}</div>
                <button
                  onClick={() => remove(d.slug)}
                  className="mt-0.5 text-[12px] font-semibold text-ink-faint underline underline-offset-2 hover:text-terracota"
                >
                  Quitar
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <Link href="/" className="btn-ghost mt-3 w-full text-[14.5px]">
        + Agregar otro día
      </Link>

      {/* Aviso de mínimo */}
      {!enough && (
        <div className="mt-4 animate-fade-up rounded-2xl border-2 border-terracota/35 bg-terracota/8 px-4 py-3.5">
          <p className="text-[14px] font-800 text-terracota-dark">
            Falta {falta} taller para poder inscribirte
          </p>
          <p className="mt-0.5 text-[13px] leading-snug text-ink-soft">
            Cada niño debe participar en {RULES.minDaysPerChild} talleres como mínimo, para que
            alcance a desarrollar la técnica.
          </p>
        </div>
      )}

      {/* Anzuelo plan económico */}
      {enough && faltanVolumen > 0 && faltanVolumen <= 2 && (
        <div className="mt-4 animate-fade-up">
          <DiscountNudge
            text={`Agrega ${faltanVolumen} ${faltanVolumen === 1 ? "taller" : "talleres"} más y activas el plan económico: ${RULES.volumePercent}% de descuento en toda tu compra.`}
          />
        </div>
      )}

      {/* Cantidad de niños */}
      <div className="card mt-5 p-5 animate-fade-up">
        <p className="eyebrow">¿Cuántos niños vas a inscribir?</p>
        <div className="mt-3 flex items-center justify-between gap-4">
          <p className="text-[13.5px] leading-snug text-ink-soft">
            {kids > 1 ? (
              <>
                <strong className="text-sage-dark">
                  Cada participante lleva {RULES.groupPercent}% de descuento
                </strong>{" "}
                por venir en grupo.
              </>
            ) : (
              <>
                Si inscribes 2 o más,{" "}
                <strong className="text-sage-dark">
                  cada participante se lleva {RULES.groupPercent}% de descuento
                </strong>
                .
              </>
            )}
          </p>
          <div className="flex shrink-0 items-center gap-3 rounded-full border border-cream-200 bg-cream-100 p-1.5">
            <button
              onClick={() => setKids(kids - 1)}
              disabled={kids <= 1}
              aria-label="Quitar un niño"
              className="grid h-9 w-9 place-items-center rounded-full bg-white text-[20px] font-700 text-ink shadow-card active:scale-95 disabled:opacity-35"
            >
              −
            </button>
            <span className="w-6 text-center font-display text-[21px] font-700 text-ink">{kids}</span>
            <button
              onClick={() => setKids(kids + 1)}
              disabled={kids >= 6}
              aria-label="Agregar un niño"
              className="grid h-9 w-9 place-items-center rounded-full bg-white text-[20px] font-700 text-ink shadow-card active:scale-95 disabled:opacity-35"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Total */}
      <div className="mt-5 overflow-hidden rounded-xl3 border-2 border-ink/12 bg-white shadow-lift animate-fade-up">
        <div className="space-y-3 p-5">
          <div className="flex items-center justify-between text-[14.5px]">
            <span className="text-ink-soft">
              {chosen.length} {chosen.length === 1 ? "taller" : "talleres"} × {kids}{" "}
              {kids === 1 ? "niño" : "niños"}
            </span>
            <span className="font-700 text-ink">{usdExact(order.base)}</span>
          </div>

          <DiscountLines order={order} />

          <div className="border-t border-dashed border-cream-200 pt-3.5">
            <TotalBlock
              base={order.base}
              total={order.total}
              right={
                <div className="pb-1 text-right text-[12.5px] leading-snug text-ink-soft">
                  {kids > 1 && (
                    <>
                      {usdExact(perChild.total)} por niño
                      <br />
                    </>
                  )}
                  {chosen.length} {chosen.length === 1 ? "taller" : "talleres"}
                </div>
              }
            />
          </div>
        </div>

        <div className="border-t border-cream-200 bg-cream-100/70 px-5 py-3.5">
          <p className="text-[13px] leading-snug text-ink-soft">
            <strong className="text-ink">El pago se realiza en bolívares</strong> a la tasa BCV del
            día. Al finalizar te enviamos los datos por WhatsApp.
          </p>
        </div>
      </div>

      {/* Barra fija */}
      <div className="fixed inset-x-0 bottom-0 z-50 animate-slide-up px-3 pb-3">
        <div className="mx-auto max-w-2xl rounded-xl3 border border-ink/10 bg-ink/95 p-3 shadow-bar backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1 pl-2">
              {enough ? (
                <BarPrice
                  base={order.base}
                  total={order.total}
                  percent={perChild.percent}
                  caption="Total de la inscripción"
                />
              ) : (
                <div className="text-cream">
                  <div className="text-[12px] font-semibold text-gold-light">
                    Falta {falta} taller
                  </div>
                  <div className="text-[14.5px] font-700 leading-snug">
                    Mínimo {RULES.minDaysPerChild} talleres por niño
                  </div>
                </div>
              )}
            </div>
            {enough ? (
              <Link href="/inscripcion" className="btn shrink-0 bg-cream px-5 py-3.5 text-[15px] text-ink shadow-lift">
                Finalizar
                <svg viewBox="0 0 24 24" style={{ height: 18, width: 18 }} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </Link>
            ) : (
              <Link href="/" className="btn shrink-0 border-2 border-cream/30 bg-transparent px-5 py-3 text-[14.5px] text-cream">
                Elegir otro
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
