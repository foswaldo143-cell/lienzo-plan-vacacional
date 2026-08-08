"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { accent, DayGlyph } from "./accents";
import { priceOrder, packageSavings, RULES, daysToVolume } from "@/lib/pricing";
import { usdExact } from "@/lib/format";
import { BarPrice, DiscountNudge } from "./PriceTag";
import type { DayWithAvailability, Pkg } from "@/lib/types";

function Cupos({ left, cap }: { left: number; cap: number }) {
  if (left <= 0)
    return <span className="chip bg-ink/8 text-ink-faint">Cupos agotados</span>;
  if (left <= 4)
    return (
      <span className="chip bg-terracota/12 text-terracota-dark">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-terracota" />
        Solo {left} {left === 1 ? "cupo" : "cupos"}
      </span>
    );
  return <span className="chip bg-sage/12 text-sage-dark">{left} cupos libres</span>;
}

function DayCard({ day, index }: { day: DayWithAvailability; index: number }) {
  const [open, setOpen] = useState(false);
  const { has, toggle } = useCart();
  const a = accent(day.accent);
  const selected = has(day.slug);
  const sold = day.soldout;

  return (
    <article
      className={`card relative overflow-hidden animate-fade-up transition-all duration-300 ${
        selected ? `${a.ring} border-2 shadow-lift` : "border"
      } ${sold ? "opacity-70" : ""}`}
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className={`pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-gradient-to-br ${a.grad} blur-[2px]`} />

      <div className="relative p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`chip ${a.bg} ${a.text}`}>Día {index + 1}</span>
              <span className="text-[13px] font-bold text-ink-soft">{day.weekday_label} de agosto</span>
            </div>
            <p className={`mt-3 text-[11px] font-bold uppercase tracking-[0.16em] ${a.text}`}>
              {day.tagline}
            </p>
            <h3 className="mt-1 font-display text-[26px] font-700 leading-[1.12] tracking-tight text-ink">
              {day.title}
            </h3>
          </div>
          <div className={`shrink-0 ${a.text} opacity-70`}>
            <DayGlyph slug={day.slug} />
          </div>
        </div>

        <p className={`mt-3 text-[14.5px] leading-relaxed text-ink-soft ${open ? "" : "line-clamp-2"}`}>
          {day.description}
        </p>

        {open && (
          <div className="mt-4 animate-fade-up">
            <p className="eyebrow">Todo esto incluido</p>
            <ul className="mt-2 space-y-2">
              {day.includes.map((it) => (
                <li key={it} className="flex items-start gap-2.5 text-[14px] text-ink">
                  <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${a.dot}`} />
                  {it}
                </li>
              ))}
            </ul>
            {day.teacher && (
              <p className="mt-3 text-[13px] italic text-ink-faint">Dirigido por {day.teacher}</p>
            )}
          </div>
        )}

        <button
          onClick={() => setOpen((v) => !v)}
          className={`mt-2 text-[13px] font-bold ${a.text} underline decoration-dotted underline-offset-4`}
        >
          {open ? "Ver menos" : "Ver qué incluye"}
        </button>

        {/* Horarios por edad */}
        <div className="mt-4 grid gap-2">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream-100/80 px-3.5 py-3">
            <div>
              <div className="text-[13.5px] font-800 text-ink">7 a 9 años · mañana</div>
              <div className="text-[12.5px] text-ink-soft">
                {day.morning_start} a {day.morning_end} · debe venir desayunado
              </div>
            </div>
            <Cupos left={day.left_manana} cap={day.capacity_morning} />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream-100/80 px-3.5 py-3">
            <div>
              <div className="text-[13.5px] font-800 text-ink">10 años o más · tarde</div>
              <div className="text-[12.5px] text-ink-soft">
                {day.afternoon_start} a {day.afternoon_end} · debe venir almorzado
              </div>
            </div>
            <Cupos left={day.left_tarde} cap={day.capacity_afternoon} />
          </div>
        </div>

        {/* Precio + acción */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <div>
            <div className="font-display text-[27px] font-700 leading-none text-ink">
              {usdExact(day.price_usd)}
            </div>
            <div className="text-[12px] font-semibold text-ink-faint">por niño</div>
          </div>

          <button
            disabled={sold}
            onClick={() => toggle(day.slug)}
            aria-pressed={selected}
            className={`btn min-w-[9.5rem] px-5 py-3.5 text-[15px] ${
              sold
                ? "cursor-not-allowed bg-ink/8 text-ink-faint"
                : selected
                ? `${a.solid} text-white shadow-lift`
                : "border-2 border-ink/15 bg-white text-ink hover:border-ink/30"
            }`}
          >
            {sold ? (
              "Agotado"
            ) : selected ? (
              <>
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ height: 18, width: 18 }}>
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Agregado
              </>
            ) : (
              "Elegir este día"
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

function PackageCard({ pkg, days }: { pkg: Pkg; days: DayWithAvailability[] }) {
  const { slugs, setSlugs } = useCart();
  const saving = packageSavings(pkg, days);
  const available = pkg.day_slugs.filter((s) => days.some((d) => d.slug === s && !d.soldout));
  const applied = pkg.day_slugs.every((s) => slugs.includes(s));

  return (
    <div className="relative overflow-hidden rounded-xl3 border-2 border-gold/50 bg-gradient-to-br from-gold-light/45 via-cream to-cream-100 p-5 shadow-lift">
      <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-gold/20 blur-xl" />
      <div className="relative">
        <div className="flex items-center gap-2">
          {pkg.badge && (
            <span className="chip bg-gold-dark text-white">
              {pkg.badge}
              {saving > 0 ? ` ${usdExact(saving)}` : ""}
            </span>
          )}
          <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-gold-dark">
            Oferta destacada
          </span>
        </div>
        <h3 className="mt-2.5 font-display text-[25px] font-700 leading-tight text-ink">{pkg.name}</h3>
        {pkg.description && <p className="mt-1.5 text-[14.5px] text-ink-soft">{pkg.description}</p>}

        <div className="mt-3.5 flex items-end gap-2.5">
          <span className="font-display text-[32px] font-700 leading-none text-ink">
            {usdExact(pkg.price_usd)}
          </span>
          {saving > 0 && (
            <span className="pb-1 text-[15px] font-semibold text-ink-faint line-through">
              {usdExact(pkg.price_usd + saving)}
            </span>
          )}
        </div>

        <button
          onClick={() =>
            setSlugs(applied ? slugs.filter((s) => !pkg.day_slugs.includes(s)) : Array.from(new Set([...slugs, ...available])))
          }
          className={`btn mt-4 w-full px-6 py-3.5 text-[15px] ${
            applied ? "bg-ink text-cream" : "bg-gold-dark text-white shadow-lift"
          }`}
        >
          {applied ? "Paquete agregado · quitar" : "Agregar el paquete completo"}
        </button>
      </div>
    </div>
  );
}

export function Catalog({ days, packages }: { days: DayWithAvailability[]; packages: Pkg[] }) {
  return (
    <div className="space-y-4">
      {packages.length > 0 && (
        <div className="space-y-4 pb-1">
          {packages.map((p) => (
            <PackageCard key={p.id} pkg={p} days={days} />
          ))}
        </div>
      )}
      {days.map((d, i) => (
        <DayCard key={d.id} day={d} index={i} />
      ))}
    </div>
  );
}

export function CartBar({ days, packages }: { days: DayWithAvailability[]; packages: Pkg[] }) {
  const { slugs, kids, ready } = useCart();
  const n = slugs.length;

  const order = useMemo(
    () => priceOrder(Array.from({ length: Math.max(1, kids) }, () => slugs), days, packages),
    [slugs, kids, days, packages]
  );

  if (!ready || n === 0) return null;

  const falta = RULES.minDaysPerChild - n;
  const enough = falta <= 0;
  const faltanVolumen = daysToVolume(slugs);

  const nudge = !enough
    ? null
    : faltanVolumen === 1
    ? `Agrega 1 taller más y activas el plan económico: ${RULES.volumePercent}% menos en todo.`
    : kids === 1 && order.discount === 0
    ? `¿Van dos o más niños? Cada participante se lleva ${RULES.groupPercent}% de descuento — hermanos, primos o amigos.`
    : null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 animate-slide-up px-3 pb-3">
      <div className="mx-auto max-w-2xl space-y-2">
        {nudge && (
          <div className="animate-fade-up rounded-xl3 shadow-lift">
            <DiscountNudge text={nudge} />
          </div>
        )}

        <div className="rounded-xl3 border border-ink/10 bg-ink/95 p-3 shadow-bar backdrop-blur-md">
          {enough ? (
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1 pl-2">
                <BarPrice
                  base={order.base}
                  total={order.total}
                  percent={order.children[0]?.percent}
                  caption={
                    kids > 1
                      ? `${n} ${n === 1 ? "taller" : "talleres"} · ${kids} niños`
                      : `${n} ${n === 1 ? "taller elegido" : "talleres elegidos"} · por niño`
                  }
                />
              </div>
              <Link
                href="/carrito"
                className="btn animate-pop shrink-0 bg-cream px-5 py-3.5 text-[15px] text-ink shadow-lift"
              >
                Ver mi resumen
                <svg viewBox="0 0 24 24" style={{ height: 18, width: 18 }} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1 pl-2 text-cream">
                <div className="text-[12px] font-semibold text-gold-light">
                  Falta {falta} taller para continuar
                </div>
                <div className="text-[14.5px] font-700 leading-snug">
                  Cada niño debe inscribirse en {RULES.minDaysPerChild} talleres como mínimo
                </div>
              </div>
              <a
                href="#dias"
                className="btn shrink-0 border-2 border-cream/30 bg-transparent px-5 py-3 text-[14.5px] text-cream"
              >
                Elegir otro
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
