import { getCatalog } from "@/lib/data";
import { Catalog, CartBar } from "@/components/Catalog";
import { Wordmark } from "@/components/Brand";
import { WA_NUMBER } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { days, packages } = await getCatalog();

  return (
    <main className="min-h-screen pb-32">
      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-terracota/12 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 top-32 h-64 w-64 rounded-full bg-sage/14 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-48 w-48 rounded-full bg-gold/12 blur-3xl" />

        <div className="relative mx-auto max-w-2xl px-5 pb-9 pt-7">
          <Wordmark />

          <div className="mt-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-terracota/25 bg-white/70 px-3.5 py-1.5">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-terracota" />
              <span className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-terracota-dark">
                Cupos limitados · Del 24 al 28 de agosto
              </span>
            </div>

            <h1 className="mt-5 font-display text-[40px] font-900 leading-[1.03] tracking-[-0.02em] text-ink sm:text-[52px]">
              Una semana de{" "}
              <span className="brush-underline">arte</span> que tu hijo
              va a recordar toda la vida.
            </h1>

            <p className="mt-4 max-w-lg text-[16.5px] leading-relaxed text-ink-soft">
              Cinco talleres, cinco técnicas, cinco obras hechas por sus propias manos.
              Grafito, cerámica, acuarela, lienzo y un cierre dulce decorando su propia torta —
              todo guiado por artistas profesionales, con los materiales y la merienda incluidos.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {[
                "Materiales incluidos",
                "Merienda incluida",
                "Grupos por edad",
                "Artistas profesionales",
              ].map((t) => (
                <span key={t} className="chip border border-ink/12 bg-white/75 text-ink-soft">
                  <svg viewBox="0 0 24 24" style={{ height: 14, width: 14 }} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-sage-dark">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  {t}
                </span>
              ))}
            </div>

            <a href="#dias" className="btn-primary mt-7 w-full text-[16px] sm:w-auto">
              Elegir los días
              <svg viewBox="0 0 24 24" style={{ height: 18, width: 18 }} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M6 13l6 6 6-6" />
              </svg>
            </a>
          </div>
        </div>
      </section>

      {/* ---------- CÓMO FUNCIONA ---------- */}
      <section className="mx-auto max-w-2xl px-5">
        <div className="rounded-xl3 border border-cream-200 bg-white/70 p-5">
          <p className="eyebrow">Inscribirse toma 2 minutos</p>
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">
            {[
              ["Elige los días", "Marca los talleres que quieras. Puedes venir uno solo o toda la semana."],
              ["Llena los datos", "Nombre del niño, quién lo lleva y lo busca, y contactos de emergencia."],
              ["Confirma por WhatsApp", "Te escribimos el resumen listo y coordinamos el pago en Bs."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3 sm:flex-col sm:gap-2">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-terracota text-[13px] font-800 text-cream">
                  {i + 1}
                </span>
                <div>
                  <div className="text-[14.5px] font-800 text-ink">{t}</div>
                  <div className="text-[13px] leading-snug text-ink-soft">{d}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- DESCUENTOS ---------- */}
      <section className="mx-auto max-w-2xl px-5 pt-4">
        <div className="relative overflow-hidden rounded-xl3 border-2 border-gold/45 bg-gradient-to-br from-gold-light/40 via-cream to-cream-100 p-5 shadow-lift">
          <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-gold/20 blur-2xl" />
          <div className="relative">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gold text-white">
                <svg viewBox="0 0 24 24" style={{ height: 15, width: 15 }} fill="currentColor">
                  <path d="M12 2l2.4 6.2L21 9l-4.8 4.3L17.6 20 12 16.8 6.4 20l1.4-6.7L3 9l6.6-.8L12 2z" />
                </svg>
              </span>
              <span className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-gold-dark">
                Dos formas de pagar menos
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/75 p-4">
                <div className="font-display text-[30px] font-700 leading-none text-gold-dark">−5%</div>
                <div className="mt-1.5 text-[14.5px] font-800 leading-snug text-ink">
                  Plan económico
                </div>
                <p className="mt-1 text-[13px] leading-snug text-ink-soft">
                  Si tu hijo participa en <strong className="text-ink">4 talleres o más</strong> —los
                  que tú elijas— baja el total de toda la compra.
                </p>
              </div>
              <div className="rounded-2xl bg-white/75 p-4">
                <div className="font-display text-[30px] font-700 leading-none text-gold-dark">−5%</div>
                <div className="mt-1.5 text-[14.5px] font-800 leading-snug text-ink">
                  Por cada participante
                </div>
                <p className="mt-1 text-[13px] leading-snug text-ink-soft">
                  Inscribes <strong className="text-ink">2 niños o más</strong> y cada uno se lleva su
                  descuento. Hermanos, primos o amigos.
                </p>
              </div>
            </div>

            <p className="mt-3.5 rounded-2xl bg-ink/[0.05] px-4 py-3 text-[13.5px] font-semibold leading-snug text-ink">
              ¿Cumples las dos? Se suman: <strong className="text-gold-dark">10% de descuento</strong>{" "}
              en toda tu inscripción.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- DÍAS ---------- */}
      <section id="dias" className="mx-auto max-w-2xl px-5 pt-9">
        <div className="mb-5">
          <p className="eyebrow">El programa completo</p>
          <h2 className="mt-1.5 font-display text-[30px] font-700 leading-tight tracking-tight text-ink">
            Elige los días que quieras
          </h2>
          <p className="mt-1.5 text-[14.5px] text-ink-soft">
            Cada día es una experiencia completa. Mientras más días, más técnicas aprende — y el
            jueves las aplica todas en su propio lienzo.
          </p>
          <div className="mt-3 inline-flex items-start gap-2 rounded-2xl border border-terracota/25 bg-terracota/8 px-3.5 py-2.5">
            <svg viewBox="0 0 24 24" style={{ height: 17, width: 17 }} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="mt-[1px] shrink-0 text-terracota-dark">
              <circle cx="12" cy="12" r="9" /><path d="M12 8v.01M12 11v5" />
            </svg>
            <p className="text-[13px] font-semibold leading-snug text-terracota-dark">
              Cada niño se inscribe en 2 talleres como mínimo, para que le alcance el tiempo de
              aprender la técnica y llevarse su obra terminada.
            </p>
          </div>
        </div>

        <Catalog days={days} packages={packages} />
      </section>

      {/* ---------- CIERRE ---------- */}
      <section className="mx-auto max-w-2xl px-5 pt-10">
        <div className="rounded-xl3 border border-cream-200 bg-white/70 p-5">
          <h3 className="font-display text-[21px] font-700 text-ink">Antes de inscribirte</h3>
          <ul className="mt-3 space-y-2.5 text-[14px] leading-relaxed text-ink-soft">
            <li>· Cada niño debe inscribirse en <strong className="text-ink">mínimo 2 talleres</strong>.</li>
            <li>· <strong className="text-ink">4 talleres o más</strong> = 5% de descuento. <strong className="text-ink">2 niños o más</strong> = 5% de descuento para cada participante (hermanos, primos o amigos). Los dos beneficios se suman.</li>
            <li>· Los niños de <strong className="text-ink">7 a 9 años</strong> asisten en el turno de la mañana y deben venir desayunados.</li>
            <li>· Los niños de <strong className="text-ink">10 años o más</strong> asisten en el turno de la tarde y deben venir almorzados.</li>
            <li>· El pago se realiza <strong className="text-ink">en bolívares a la tasa BCV del día</strong>. Al finalizar te escribimos por WhatsApp con los datos.</li>
            <li>· El cupo queda <strong className="text-ink">reservado al confirmar el pago</strong>.</li>
          </ul>
          <a
            href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Hola Lienzo! Tengo una pregunta sobre el plan vacacional de arte.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost mt-5 w-full text-[15px]"
          >
            ¿Tienes dudas? Escríbenos por WhatsApp
          </a>
        </div>

        <p className="py-9 text-center text-[12.5px] text-ink-faint">
          Lienzo · Estudio de arte · Plan Vacacional 24 al 28 de agosto
        </p>
      </section>

      <CartBar days={days} packages={packages} />
    </main>
  );
}
