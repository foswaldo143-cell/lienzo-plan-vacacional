"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import { accent } from "./accents";
import { priceOrder, RULES, daysToVolume } from "@/lib/pricing";
import { usdExact, shiftForAge, ageGroupLabel, dayHours } from "@/lib/format";
import { BarPrice, DiscountLines, DiscountNudge } from "./PriceTag";
import type { DayWithAvailability, Pkg } from "@/lib/types";

type Kid = { key: string; full_name: string; age: string; allergies: string; slugs: string[] };

const uid = () => Math.random().toString(36).slice(2, 9);

export function RegistrationForm({ days, packages }: { days: DayWithAvailability[]; packages: Pkg[] }) {
  const router = useRouter();
  const { slugs, kids: kidsCount, ready, clear } = useCart();

  const [kids, setKids] = useState<Kid[]>([]);
  const [guardian, setGuardian] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [pickup, setPickup] = useState("");
  const [samePerson, setSamePerson] = useState(true);
  const [phone1, setPhone1] = useState("");
  const [phone2, setPhone2] = useState("");
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [errDetail, setErrDetail] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!ready) return;
    setKids(
      Array.from({ length: Math.max(1, kidsCount) }, () => ({
        key: uid(),
        full_name: "",
        age: "",
        allergies: "",
        slugs: [...slugs],
      }))
    );
  }, [ready, kidsCount, slugs]);

  const chosenDays = useMemo(
    () => days.filter((d) => slugs.includes(d.slug)).sort((a, b) => a.sort_order - b.sort_order),
    [days, slugs]
  );

  const order = useMemo(
    () => priceOrder(kids.map((k) => k.slugs), days, packages),
    [kids, days, packages]
  );
  const totals = order.children;
  const incomplete = kids.filter((k) => k.slugs.length < RULES.minDaysPerChild);
  const canSubmit = incomplete.length === 0;

  const setKid = (key: string, patch: Partial<Kid>) =>
    setKids((ks) => ks.map((k) => (k.key === key ? { ...k, ...patch } : k)));

  const toggleKidDay = (key: string, slug: string) =>
    setKids((ks) =>
      ks.map((k) =>
        k.key === key
          ? {
              ...k,
              slugs: k.slugs.includes(slug)
                ? k.slugs.filter((s) => s !== slug)
                : [...k.slugs, slug],
            }
          : k
      )
    );

  async function submit() {
    setErr(null);
    setErrDetail(null);

    for (const k of kids) {
      if (!k.full_name.trim()) return setErr("Escribe el nombre y apellido de cada niño.");
      const age = Number(k.age);
      if (!age || age < 4 || age > 17)
        return setErr(`Indica una edad válida para ${k.full_name.trim() || "el niño"}.`);
      if (k.slugs.length < RULES.minDaysPerChild)
        return setErr(
          `${k.full_name.trim() || "Cada niño"} debe estar inscrito en ${RULES.minDaysPerChild} talleres como mínimo.`
        );
    }
    if (!guardian.trim()) return setErr("Escribe el nombre del representante.");
    if (!dropoff.trim()) return setErr("Indica quién llevará al niño.");
    if (!(samePerson ? dropoff : pickup).trim()) return setErr("Indica quién buscará al niño.");
    if (phone1.replace(/\D/g, "").length < 7) return setErr("El primer teléfono no es válido.");
    if (phone2.replace(/\D/g, "").length < 7)
      return setErr("Necesitamos un segundo teléfono de emergencia.");

    setSending(true);
    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guardian_name: guardian,
          dropoff_name: dropoff,
          pickup_name: samePerson ? dropoff : pickup,
          phone_1: phone1,
          phone_2: phone2,
          notes,
          children: kids.map((k) => ({
            full_name: k.full_name,
            age: Number(k.age),
            allergies: k.allergies,
            day_slugs: k.slugs,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSending(false);
        if (data?.detail) setErrDetail(String(data.detail));
        return setErr(data?.error ?? "No pudimos guardar la inscripción. Intenta de nuevo.");
      }
      clear();
      router.push(`/gracias/${data.code}`);
    } catch {
      setSending(false);
      setErr("Revisa tu conexión a internet e intenta de nuevo.");
    }
  }

  if (!ready) return <div className="h-56 animate-pulse rounded-xl2 bg-cream-100" />;

  if (chosenDays.length === 0)
    return (
      <div className="card p-8 text-center">
        <h2 className="font-display text-[23px] font-700 text-ink">No hay talleres seleccionados</h2>
        <p className="mt-2 text-[14.5px] text-ink-soft">Elige primero los días del plan vacacional.</p>
        <Link href="/" className="btn-primary mt-6 w-full">Ver los talleres</Link>
      </div>
    );

  return (
    <div className="space-y-5">
      <div className="animate-fade-up">
        <p className="eyebrow">Último paso</p>
        <h2 className="mt-1.5 font-display text-[27px] font-700 leading-tight text-ink">
          Cuéntanos de tu artista
        </h2>
        <p className="mt-1.5 text-[14.5px] text-ink-soft">
          Estos datos nos permiten cuidar bien a tu hijo. No necesitas crear ninguna cuenta.
        </p>
      </div>

      {/* ---- NIÑOS ---- */}
      {kids.map((k, i) => {
        const age = Number(k.age);
        const shift = age >= 4 ? shiftForAge(age) : null;
        const priced = totals[i];
        return (
          <section key={k.key} className="card p-5 animate-fade-up">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[20px] font-700 text-ink">
                {kids.length > 1 ? `Niño ${i + 1}` : "Datos del niño"}
              </h3>
              {kids.length > 1 && (
                <button
                  onClick={() => setKids((ks) => ks.filter((x) => x.key !== k.key))}
                  className="text-[12.5px] font-semibold text-ink-faint underline underline-offset-2 hover:text-terracota"
                >
                  Quitar
                </button>
              )}
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="label">Nombre y apellido del niño *</label>
                <input
                  className="input"
                  value={k.full_name}
                  autoComplete="off"
                  placeholder="Ej: Sofía Martínez"
                  onChange={(e) => setKid(k.key, { full_name: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Edad *</label>
                <input
                  className="input"
                  inputMode="numeric"
                  type="number"
                  min={4}
                  max={17}
                  value={k.age}
                  placeholder="Ej: 8"
                  onChange={(e) => setKid(k.key, { age: e.target.value })}
                />
                {shift && (
                  <div
                    className={`mt-2 rounded-2xl px-3.5 py-2.5 text-[13px] font-semibold ${
                      shift === "manana" ? "bg-gold/12 text-gold-dark" : "bg-indigo/10 text-indigo-dark"
                    }`}
                  >
                    {shift === "manana" ? "☀️ Turno mañana" : "🌤️ Turno tarde"} · {ageGroupLabel(shift)}
                    <div className="mt-0.5 font-normal opacity-90">
                      {shift === "manana"
                        ? "Debe venir desayunado."
                        : "Debe venir almorzado."}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="label">¿Es alérgico a algún alimento? *</label>
                <input
                  className="input"
                  value={k.allergies}
                  placeholder="Escribe «ninguna» si no tiene alergias"
                  onChange={(e) => setKid(k.key, { allergies: e.target.value })}
                />
                <p className="mt-1.5 text-[12px] text-ink-faint">
                  Importante: en todos los talleres damos merienda.
                </p>
              </div>

              <div>
                <label className="label">Talleres de este niño *</label>
                <div className="flex flex-wrap gap-2">
                  {chosenDays.map((d) => {
                    const on = k.slugs.includes(d.slug);
                    const a = accent(d.accent);
                    return (
                      <button
                        key={d.slug}
                        onClick={() => toggleKidDay(k.key, d.slug)}
                        className={`rounded-2xl border-2 px-3.5 py-2.5 text-left transition active:scale-[.97] ${
                          on ? `${a.ring} ${a.bg}` : "border-cream-200 bg-white opacity-60"
                        }`}
                      >
                        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-faint">
                          {d.weekday_label}
                        </div>
                        <div className={`text-[13.5px] font-800 ${on ? a.text : "text-ink-soft"}`}>
                          {d.tagline}
                        </div>
                        <div className="text-[11.5px] text-ink-faint">
                          {shift ? dayHours(d, shift) : `${usdExact(d.price_usd)}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-3 text-[13px]">
                  <span className="text-ink-soft">
                    {k.slugs.length} {k.slugs.length === 1 ? "taller" : "talleres"}
                    {priced?.packageName ? ` · ${priced.packageName}` : ""}
                    {priced && priced.percent > 0 ? (
                      <span className="ml-1.5 font-800 text-sage-dark">−{priced.percent}%</span>
                    ) : null}
                  </span>
                  <span className="flex shrink-0 items-baseline gap-1.5">
                    {priced && priced.discount > 0.009 && (
                      <span className="font-600 text-ink-faint line-through decoration-terracota/60">
                        {usdExact(priced.base)}
                      </span>
                    )}
                    <span className="font-800 text-ink">{usdExact(priced?.total ?? 0)}</span>
                  </span>
                </div>

                {k.slugs.length < RULES.minDaysPerChild && (
                  <p className="mt-2 rounded-2xl bg-terracota/8 px-3.5 py-2.5 text-[13px] font-700 text-terracota-dark">
                    Elige {RULES.minDaysPerChild - k.slugs.length} taller más — el mínimo es{" "}
                    {RULES.minDaysPerChild} por niño.
                  </p>
                )}
                {k.slugs.length >= RULES.minDaysPerChild && daysToVolume(k.slugs) === 1 && (
                  <p className="mt-2 rounded-2xl bg-gold/12 px-3.5 py-2.5 text-[13px] font-700 text-gold-dark">
                    Con 1 taller más este niño activa el plan económico: {RULES.volumePercent}% menos.
                  </p>
                )}
              </div>
            </div>
          </section>
        );
      })}

      {kids.length < 6 && (
        <button
          onClick={() =>
            setKids((ks) => [...ks, { key: uid(), full_name: "", age: "", allergies: "", slugs: [...slugs] }])
          }
          className="btn-ghost w-full text-[14.5px]"
        >
          + Inscribir otro niño
        </button>
      )}

      {/* ---- REPRESENTANTE ---- */}
      <section className="card p-5 animate-fade-up">
        <h3 className="font-display text-[20px] font-700 text-ink">Datos de seguridad</h3>
        <p className="mt-1 text-[13px] text-ink-soft">
          Solo entregamos al niño a la persona autorizada aquí.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <label className="label">Nombre del representante *</label>
            <input
              className="input"
              value={guardian}
              placeholder="Ej: Carmen Martínez"
              onChange={(e) => setGuardian(e.target.value)}
            />
          </div>

          <div>
            <label className="label">¿Quién lleva al niño? *</label>
            <input
              className="input"
              value={dropoff}
              placeholder="Nombre completo"
              onChange={(e) => setDropoff(e.target.value)}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-cream-100 px-4 py-3.5">
            <input
              type="checkbox"
              checked={samePerson}
              onChange={(e) => setSamePerson(e.target.checked)}
              className="h-5 w-5 accent-terracota"
            />
            <span className="text-[14px] font-semibold text-ink">
              La misma persona lo busca al salir
            </span>
          </label>

          {!samePerson && (
            <div className="animate-fade-up">
              <label className="label">¿Quién busca al niño? *</label>
              <input
                className="input"
                value={pickup}
                placeholder="Nombre completo"
                onChange={(e) => setPickup(e.target.value)}
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Teléfono de emergencia 1 *</label>
              <input
                className="input"
                type="tel"
                inputMode="tel"
                value={phone1}
                placeholder="0412 000 0000"
                onChange={(e) => setPhone1(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Teléfono de emergencia 2 *</label>
              <input
                className="input"
                type="tel"
                inputMode="tel"
                value={phone2}
                placeholder="0424 000 0000"
                onChange={(e) => setPhone2(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="label">¿Algo más que debamos saber? (opcional)</label>
            <textarea
              className="input min-h-[92px] resize-y"
              value={notes}
              placeholder="Medicamentos, condiciones especiales, alguna recomendación…"
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Desglose */}
      {order.discount > 0.009 && (
        <div className="card animate-fade-up p-5">
          <p className="eyebrow">Descuentos aplicados</p>
          <div className="mt-3">
            <DiscountLines order={order} />
          </div>
          <div className="mt-3.5 flex items-baseline justify-between border-t border-dashed border-cream-200 pt-3.5">
            <span className="text-[13px] font-bold uppercase tracking-[0.12em] text-ink-faint">
              Total
            </span>
            <span className="flex items-baseline gap-2">
              <span className="font-display text-[17px] font-600 text-ink-faint line-through decoration-terracota/70 decoration-[2px]">
                {usdExact(order.base)}
              </span>
              <span className="font-display text-[30px] font-700 leading-none text-ink">
                {usdExact(order.total)}
              </span>
            </span>
          </div>
        </div>
      )}

      {err && (
        <div className="animate-fade-up rounded-2xl border-2 border-terracota/35 bg-terracota/8 px-4 py-3.5">
          <p className="text-[14px] font-semibold text-terracota-dark">{err}</p>
          {errDetail && (
            <p className="mt-1.5 break-words font-mono text-[11.5px] leading-snug text-terracota-dark/70">
              {errDetail}
            </p>
          )}
          <a
            href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "584226392711"}?text=${encodeURIComponent(
              "Hola Lienzo! Quiero inscribir a mi hijo en el plan vacacional pero la pagina me da un error al guardar."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-block text-[13px] font-bold text-terracota-dark underline underline-offset-2"
          >
            Escríbenos por WhatsApp y te inscribimos nosotros
          </a>
        </div>
      )}

      <p className="px-1 text-center text-[12.5px] leading-relaxed text-ink-faint">
        Al continuar te llevamos a WhatsApp con el resumen listo para coordinar el pago en bolívares
        a la tasa BCV. Tu cupo queda reservado al confirmar el pago.
      </p>

      {/* Barra fija */}
      <div className="fixed inset-x-0 bottom-0 z-50 animate-slide-up px-3 pb-3">
        <div className="mx-auto max-w-2xl rounded-xl3 border border-ink/10 bg-ink/95 p-3 shadow-bar backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1 pl-2">
              {canSubmit ? (
                <BarPrice
                  base={order.base}
                  total={order.total}
                  percent={order.children[0]?.percent}
                  caption={`${kids.length} ${kids.length === 1 ? "niño" : "niños"} · total a pagar`}
                />
              ) : (
                <div className="text-cream">
                  <div className="text-[12px] font-semibold text-gold-light">
                    Falta elegir talleres
                  </div>
                  <div className="text-[14.5px] font-700 leading-snug">
                    Mínimo {RULES.minDaysPerChild} talleres por niño
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={submit}
              disabled={sending || !canSubmit}
              className="btn-wa shrink-0 px-5 py-3.5 text-[15px]"
            >
              {sending ? (
                "Guardando\u2026"
              ) : (
                <>
                  <svg viewBox="0 0 24 24" style={{ height: 19, width: 19 }} fill="currentColor">
                    <path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.3-1.39c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.9-4.44 9.9-9.9S17.5 2 12.04 2zm5.8 14c-.25.7-1.45 1.35-2 1.4-.55.05-1.05.25-3.55-.95s-3.9-3.85-4.05-4.05c-.15-.2-.95-1.35-.9-2.5.05-1.15.7-1.7.95-1.95.25-.25.5-.3.7-.3h.5c.15 0 .35-.05.55.4.2.5.7 1.75.75 1.85.05.1.1.25 0 .4-.1.15-.15.25-.3.4l-.4.45c-.15.15-.3.3-.15.55.15.25.7 1.15 1.5 1.85.9.8 1.7 1.1 1.95 1.2.25.1.4.1.55-.05.15-.15.65-.75.85-1 .2-.25.35-.2.6-.1.25.1 1.5.7 1.75.85.25.15.4.2.45.3.05.15.05.7-.2 1.4z" />
                  </svg>
                  Ir a WhatsApp
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
