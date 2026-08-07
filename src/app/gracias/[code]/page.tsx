import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/supabase";
import { getDays } from "@/lib/data";
import { buildWhatsappMessage, whatsappUrl } from "@/lib/whatsapp";
import { usdExact, ageGroupLabel, dayHours } from "@/lib/format";
import { Wordmark } from "@/components/Brand";
import { AutoOpen } from "@/components/AutoOpen";
import type { Registration } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "¡Listo! Confirma por WhatsApp · Lienzo" };

export default async function GraciasPage({ params }: { params: { code: string } }) {
  const code = decodeURIComponent(params.code).toUpperCase();

  const { data, error } = await db()
    .from("registrations")
    .select("*, children(*)")
    .eq("code", code)
    .maybeSingle();

  if (error || !data) notFound();

  const reg = data as unknown as Registration;
  const days = await getDays(true);
  const bySlug = new Map(days.map((d) => [d.slug, d]));
  const msg = buildWhatsappMessage(reg, days);
  const wa = whatsappUrl(msg);

  return (
    <main className="min-h-screen pb-16">
      <AutoOpen url={wa} />

      <div className="mx-auto max-w-2xl px-5 pt-7">
        <Wordmark />

        <div className="mt-8 animate-fade-up text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-sage/15">
            <svg viewBox="0 0 24 24" className="h-9 w-9 text-sage-dark" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <h1 className="mt-4 font-display text-[31px] font-700 leading-tight tracking-tight text-ink">
            ¡Ya casi está!
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-[15.5px] leading-relaxed text-ink-soft">
            Guardamos la inscripción de{" "}
            <strong className="text-ink">
              {(reg.children ?? []).map((c) => c.full_name.split(" ")[0]).join(" y ")}
            </strong>
            . Te estamos abriendo WhatsApp con el resumen listo para{" "}
            <strong className="text-ink">coordinar el pago y confirmar el cupo</strong>.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-cream-200 bg-white/80 px-4 py-2">
            <span className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-ink-faint">
              Código
            </span>
            <span className="font-display text-[17px] font-700 tracking-wide text-ink">{reg.code}</span>
          </div>
        </div>

        <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-wa mt-7 w-full animate-pop text-[16.5px]">
          <svg viewBox="0 0 24 24" style={{ height: 21, width: 21 }} fill="currentColor">
            <path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.3-1.39c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.9-4.44 9.9-9.9S17.5 2 12.04 2zm5.8 14c-.25.7-1.45 1.35-2 1.4-.55.05-1.05.25-3.55-.95s-3.9-3.85-4.05-4.05c-.15-.2-.95-1.35-.9-2.5.05-1.15.7-1.7.95-1.95.25-.25.5-.3.7-.3h.5c.15 0 .35-.05.55.4.2.5.7 1.75.75 1.85.05.1.1.25 0 .4-.1.15-.15.25-.3.4l-.4.45c-.15.15-.3.3-.15.55.15.25.7 1.15 1.5 1.85.9.8 1.7 1.1 1.95 1.2.25.1.4.1.55-.05.15-.15.65-.75.85-1 .2-.25.35-.2.6-.1.25.1 1.5.7 1.75.85.25.15.4.2.45.3.05.15.05.7-.2 1.4z" />
          </svg>
          Enviar mi inscripción por WhatsApp
        </a>
        <p className="mt-2.5 text-center text-[12.5px] text-ink-faint">
          Si WhatsApp no se abrió solo, toca el botón verde.
        </p>

        {/* Resumen */}
        <section className="card mt-7 p-5">
          <p className="eyebrow">Resumen guardado</p>
          <div className="mt-3 space-y-4">
            {(reg.children ?? []).map((c) => (
              <div key={c.id} className="rounded-2xl bg-cream-100/70 p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="font-display text-[19px] font-700 text-ink">{c.full_name}</div>
                  <div className="flex shrink-0 items-baseline gap-1.5 text-[15px]">
                    {Number(c.discount_usd) > 0 && (
                      <span className="font-600 text-ink-faint line-through decoration-terracota/60">
                        {usdExact(Number(c.base_usd))}
                      </span>
                    )}
                    <span className="font-800 text-ink">{usdExact(Number(c.subtotal_usd))}</span>
                  </div>
                </div>
                <div className="mt-0.5 text-[12.5px] font-semibold text-ink-faint">
                  {c.age} años · {c.shift === "manana" ? "turno mañana" : "turno tarde"} ·{" "}
                  {ageGroupLabel(c.shift)}
                </div>
                <ul className="mt-2.5 space-y-1.5">
                  {c.day_slugs.map((s) => {
                    const d = bySlug.get(s);
                    if (!d) return null;
                    return (
                      <li key={s} className="flex items-baseline justify-between gap-3 text-[13.5px]">
                        <span className="text-ink">
                          <strong>{d.weekday_label}</strong> · {d.tagline}
                        </span>
                        <span className="shrink-0 text-ink-faint">{dayHours(d, c.shift)}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[12.5px] text-ink-soft">
                  <span>Alergias: {c.allergies?.trim() ? c.allergies : "ninguna"}</span>
                  {Number(c.discount_percent) > 0 && (
                    <span className="chip bg-sage/15 text-sage-dark">
                      −{Number(c.discount_percent)}% de descuento
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 border-t border-dashed border-cream-200 pt-4">
            {Number(reg.discount_usd) > 0 && (
              <>
                <div className="flex items-center justify-between text-[14px]">
                  <span className="text-ink-soft">Precio sin descuento</span>
                  <span className="font-600 text-ink-faint line-through decoration-terracota/60">
                    {usdExact(Number(reg.base_usd))}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[14px]">
                  <span className="font-700 text-sage-dark">Descuentos aplicados</span>
                  <span className="font-800 text-sage-dark">
                    − {usdExact(Number(reg.discount_usd))}
                  </span>
                </div>
              </>
            )}
            <div className="flex items-end justify-between pt-1">
              <div className="text-[12px] font-bold uppercase tracking-[0.14em] text-ink-faint">
                Total a pagar
              </div>
              <div className="font-display text-[32px] font-700 leading-none text-ink">
                {usdExact(Number(reg.total_usd))}
              </div>
            </div>
            <p className="text-[12.5px] text-ink-soft">
              El pago se realiza en bolívares a la tasa BCV del día.
            </p>
          </div>
        </section>

        <Link href="/" className="btn-ghost mt-5 w-full text-[14.5px]">
          Volver al catálogo
        </Link>

        <p className="py-9 text-center text-[12.5px] text-ink-faint">
          Lienzo · Estudio de arte
        </p>
      </div>
    </main>
  );
}
