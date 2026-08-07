"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "./Brand";
import { usdExact, dayHours } from "@/lib/format";
import type { Day, Pkg, Registration } from "@/lib/types";

type Tab = "inscritos" | "dias" | "paquetes";
type Status = "pendiente" | "pagado" | "cancelado";

const STATUS_STYLE: Record<Status, string> = {
  pendiente: "bg-gold/15 text-gold-dark border-gold/35",
  pagado: "bg-sage/15 text-sage-dark border-sage/40",
  cancelado: "bg-ink/8 text-ink-faint border-ink/15",
};

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString("es-VE", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
  });

/** Convierte 0412-1234567 a 584121234567 para wa.me */
function waPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("58")) return d;
  if (d.startsWith("0")) return "58" + d.slice(1);
  if (d.length === 10) return "58" + d;
  return d;
}

export function AdminPanel({
  registrations,
  days,
  packages,
  taken,
}: {
  registrations: Registration[];
  days: Day[];
  packages: Pkg[];
  taken: Record<string, { manana: number; tarde: number }>;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("inscritos");
  const [busy, setBusy] = useState(false);

  async function call(url: string, method: string, body?: unknown) {
    setBusy(true);
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    setBusy(false);
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      alert(d.error ?? "Ocurrió un error.");
      return false;
    }
    router.refresh();
    return true;
  }

  return (
    <main className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3.5">
          <Logo className="h-8 w-8" />
          <div className="min-w-0 flex-1">
            <div className="font-display text-[18px] font-700 leading-none text-ink">
              Panel de inscripciones
            </div>
            <div className="text-[11.5px] font-semibold text-ink-faint">
              Plan Vacacional · 24 al 28 de agosto
            </div>
          </div>
          <button
            onClick={() => router.refresh()}
            className="rounded-full border border-ink/12 bg-white px-3.5 py-2 text-[12.5px] font-bold text-ink-soft active:scale-95"
          >
            Actualizar
          </button>
          <button
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              router.replace("/admin");
              router.refresh();
            }}
            className="rounded-full border border-ink/12 bg-white px-3.5 py-2 text-[12.5px] font-bold text-ink-soft active:scale-95"
          >
            Salir
          </button>
        </div>

        <div className="mx-auto flex max-w-5xl gap-1.5 px-4 pb-2.5">
          {(
            [
              ["inscritos", `Inscritos (${registrations.filter((r) => r.status !== "cancelado").length})`],
              ["dias", "Días y precios"],
              ["paquetes", `Paquetes (${packages.length})`],
            ] as [Tab, string][]
          ).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-2 text-[13px] font-bold transition ${
                tab === t ? "bg-ink text-cream" : "border border-ink/12 bg-white text-ink-soft"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <div className={`mx-auto max-w-5xl px-4 pt-5 ${busy ? "pointer-events-none opacity-60" : ""}`}>
        {tab === "inscritos" && (
          <Inscritos registrations={registrations} days={days} taken={taken} call={call} />
        )}
        {tab === "dias" && <Dias days={days} taken={taken} call={call} />}
        {tab === "paquetes" && <Paquetes packages={packages} days={days} call={call} />}
      </div>
    </main>
  );
}

/* ============================ INSCRITOS ============================ */

function Inscritos({
  registrations,
  days,
  taken,
  call,
}: {
  registrations: Registration[];
  days: Day[];
  taken: Record<string, { manana: number; tarde: number }>;
  call: (u: string, m: string, b?: unknown) => Promise<boolean>;
}) {
  const [filter, setFilter] = useState<"todos" | Status>("todos");
  const [q, setQ] = useState("");
  const bySlug = useMemo(() => new Map(days.map((d) => [d.slug, d])), [days]);

  const stats = useMemo(() => {
    const active = registrations.filter((r) => r.status !== "cancelado");
    const paid = registrations.filter((r) => r.status === "pagado");
    const pend = registrations.filter((r) => r.status === "pendiente");
    const kids = (rs: Registration[]) => rs.reduce((s, r) => s + (r.children?.length ?? 0), 0);
    return {
      inscripciones: active.length,
      ninos: kids(active),
      cobrado: paid.reduce((s, r) => s + Number(r.total_usd), 0),
      porCobrar: pend.reduce((s, r) => s + Number(r.total_usd), 0),
      descuentos: active.reduce((s, r) => s + Number(r.discount_usd ?? 0), 0),
      pendientes: pend.length,
      pagados: paid.length,
    };
  }, [registrations]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return registrations.filter((r) => {
      if (filter !== "todos" && r.status !== filter) return false;
      if (!term) return true;
      const hay = [
        r.code, r.guardian_name, r.phone_1, r.phone_2, r.dropoff_name, r.pickup_name,
        ...(r.children ?? []).map((c) => c.full_name),
      ].join(" ").toLowerCase();
      return hay.includes(term);
    });
  }, [registrations, filter, q]);

  function exportCsv() {
    const head = [
      "codigo","fecha","estado","precio_lista_usd","descuento_usd","total_usd",
      "representante","lleva","busca","tel1","tel2",
      "nino","edad","turno","alergias","dias","base_nino","descuento_nino","%_descuento","subtotal","nota",
    ];
    const rows: string[][] = [];
    for (const r of registrations)
      for (const c of r.children ?? [])
        rows.push([
          r.code, r.created_at, r.status, String(r.base_usd), String(r.discount_usd),
          String(r.total_usd), r.guardian_name, r.dropoff_name,
          r.pickup_name, r.phone_1, r.phone_2, c.full_name, String(c.age),
          c.shift === "manana" ? "mañana" : "tarde", c.allergies ?? "",
          c.day_slugs.map((s) => bySlug.get(s)?.weekday_label ?? s).join(" | "),
          String(c.base_usd), String(c.discount_usd), String(c.discount_percent),
          String(c.subtotal_usd), r.notes ?? "",
        ]);
    const csv = [head, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `lienzo-inscritos-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      {/* Métricas */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          ["Inscripciones", String(stats.inscripciones), `${stats.ninos} niños`, "text-ink"],
          ["Ya pagaron", String(stats.pagados), usdExact(stats.cobrado), "text-sage-dark"],
          ["Por cobrar", String(stats.pendientes), usdExact(stats.porCobrar), "text-gold-dark"],
          ["Potencial total", usdExact(stats.cobrado + stats.porCobrar), `${usdExact(stats.descuentos)} en descuentos`, "text-terracota-dark"],
        ].map(([label, big, sub, color]) => (
          <div key={label} className="card p-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-faint">{label}</div>
            <div className={`mt-1 font-display text-[26px] font-700 leading-none ${color}`}>{big}</div>
            <div className="mt-1 text-[12px] text-ink-soft">{sub}</div>
          </div>
        ))}
      </div>

      {/* Ocupación */}
      <div className="card mt-4 p-4">
        <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-faint">
          Ocupación por día
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {days.map((d) => {
            const t = taken[d.slug] ?? { manana: 0, tarde: 0 };
            const bar = (n: number, cap: number) => Math.min(100, cap ? (n / cap) * 100 : 0);
            return (
              <div key={d.id} className="rounded-2xl bg-cream-100/70 p-3">
                <div className="text-[13px] font-800 text-ink">{d.weekday_label} · {d.tagline}</div>
                {[
                  ["Mañana", t.manana, d.capacity_morning, "bg-gold"],
                  ["Tarde", t.tarde, d.capacity_afternoon, "bg-indigo"],
                ].map(([lab, n, cap, col]) => (
                  <div key={String(lab)} className="mt-2">
                    <div className="flex justify-between text-[11.5px] font-semibold text-ink-soft">
                      <span>{lab}</span>
                      <span>{n as number}/{cap as number}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink/8">
                      <div className={`h-full rounded-full ${col}`} style={{ width: `${bar(n as number, cap as number)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Filtros */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {(["todos", "pendiente", "pagado", "cancelado"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-2 text-[12.5px] font-bold capitalize transition ${
              filter === f ? "bg-ink text-cream" : "border border-ink/12 bg-white text-ink-soft"
            }`}
          >
            {f === "todos" ? "Todos" : f + "s"}
          </button>
        ))}
        <input
          className="input ml-auto max-w-[16rem] py-2.5 text-[14px]"
          placeholder="Buscar nombre, código, teléfono…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button onClick={exportCsv} className="btn-ghost px-4 py-2.5 text-[12.5px]">
          Exportar CSV
        </button>
      </div>

      {/* Lista */}
      <div className="mt-4 space-y-3">
        {list.length === 0 && (
          <div className="card p-8 text-center text-[14.5px] text-ink-soft">
            Todavía no hay inscripciones con este filtro.
          </div>
        )}
        {list.map((r) => (
          <RegCard key={r.id} reg={r} bySlug={bySlug} call={call} />
        ))}
      </div>
    </>
  );
}

function RegCard({
  reg,
  bySlug,
  call,
}: {
  reg: Registration;
  bySlug: Map<string, Day>;
  call: (u: string, m: string, b?: unknown) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(reg.admin_notes ?? "");
  const st = reg.status as Status;

  return (
    <article className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`chip border ${STATUS_STYLE[st]} capitalize`}>{st}</span>
            <span className="font-display text-[15px] font-700 tracking-wide text-ink">{reg.code}</span>
            <span className="text-[12px] text-ink-faint">{fmtDate(reg.created_at)}</span>
          </div>
          <div className="mt-1.5 text-[16px] font-800 leading-snug text-ink">
            {(reg.children ?? []).map((c) => c.full_name).join(" · ")}
          </div>
          <div className="text-[13px] text-ink-soft">
            Rep: {reg.guardian_name} · {reg.phone_1}
          </div>
        </div>

        <div className="text-right">
          {Number(reg.discount_usd) > 0 && (
            <div className="text-[12.5px] font-600 text-ink-faint line-through">
              {usdExact(Number(reg.base_usd))}
            </div>
          )}
          <div className="font-display text-[24px] font-700 leading-none text-ink">
            {usdExact(Number(reg.total_usd))}
          </div>
          <div className="text-[11.5px] font-semibold text-ink-faint">
            {(reg.children ?? []).length} {(reg.children ?? []).length === 1 ? "niño" : "niños"}
            {Number(reg.discount_usd) > 0 ? ` · −${usdExact(Number(reg.discount_usd))}` : ""}
          </div>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-full border border-ink/12 bg-white px-3.5 py-2 text-[12.5px] font-bold text-ink-soft active:scale-95"
        >
          {open ? "Cerrar" : "Ver detalle"}
        </button>
      </div>

      {/* Acciones rápidas */}
      <div className="flex flex-wrap gap-2 border-t border-cream-200 bg-cream-100/60 px-4 py-3">
        {st !== "pagado" ? (
          <button
            onClick={() => call(`/api/admin/registrations/${reg.id}`, "PATCH", { status: "pagado" })}
            className="btn bg-sage-dark px-4 py-2.5 text-[13px] text-white"
          >
            ✓ Marcar como pagado
          </button>
        ) : (
          <button
            onClick={() => call(`/api/admin/registrations/${reg.id}`, "PATCH", { status: "pendiente" })}
            className="btn border border-ink/15 bg-white px-4 py-2.5 text-[13px] text-ink-soft"
          >
            Volver a pendiente
          </button>
        )}
        <a
          href={`https://wa.me/${waPhone(reg.phone_1)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn bg-[#25D366] px-4 py-2.5 text-[13px] text-[#08331b]"
        >
          Escribirle
        </a>
        {st !== "cancelado" && (
          <button
            onClick={() => {
              if (confirm(`¿Cancelar la inscripción ${reg.code}? Se liberan los cupos.`))
                call(`/api/admin/registrations/${reg.id}`, "PATCH", { status: "cancelado" });
            }}
            className="btn border border-ink/15 bg-white px-4 py-2.5 text-[13px] text-ink-soft"
          >
            Cancelar
          </button>
        )}
        <button
          onClick={() => {
            if (confirm(`¿Borrar definitivamente la inscripción ${reg.code}?`))
              call(`/api/admin/registrations/${reg.id}`, "DELETE");
          }}
          className="btn ml-auto px-3 py-2.5 text-[12.5px] text-ink-faint underline"
        >
          Borrar
        </button>
      </div>

      {open && (
        <div className="animate-fade-up border-t border-cream-200 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="eyebrow">Niños</div>
              <div className="mt-2 space-y-2.5">
                {(reg.children ?? []).map((c) => (
                  <div key={c.id} className="rounded-2xl bg-cream-100/70 p-3">
                    <div className="flex justify-between gap-2">
                      <span className="text-[14.5px] font-800 text-ink">{c.full_name}</span>
                      <span className="flex items-baseline gap-1.5 text-[13.5px]">
                        {Number(c.discount_usd) > 0 && (
                          <span className="font-600 text-ink-faint line-through">
                            {usdExact(Number(c.base_usd))}
                          </span>
                        )}
                        <span className="font-700 text-ink">{usdExact(Number(c.subtotal_usd))}</span>
                      </span>
                    </div>
                    <div className="text-[12.5px] font-semibold text-ink-faint">
                      {c.age} años · turno {c.shift === "manana" ? "mañana" : "tarde"}
                      {c.package_name ? ` · ${c.package_name}` : ""}
                      {Number(c.discount_percent) > 0
                        ? ` · −${Number(c.discount_percent)}% descuento`
                        : ""}
                    </div>
                    <ul className="mt-1.5 space-y-1">
                      {c.day_slugs.map((s) => {
                        const d = bySlug.get(s);
                        return (
                          <li key={s} className="text-[12.5px] text-ink-soft">
                            · {d?.weekday_label} {d?.tagline}{" "}
                            {d ? `(${dayHours(d, c.shift)})` : ""}
                          </li>
                        );
                      })}
                    </ul>
                    <div
                      className={`mt-2 rounded-xl px-2.5 py-1.5 text-[12.5px] font-semibold ${
                        c.allergies && !/^ning/i.test(c.allergies.trim())
                          ? "bg-terracota/12 text-terracota-dark"
                          : "bg-ink/5 text-ink-faint"
                      }`}
                    >
                      Alergias: {c.allergies?.trim() || "ninguna"}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="eyebrow">Seguridad</div>
                <dl className="mt-2 space-y-1.5 text-[13.5px]">
                  {[
                    ["Representante", reg.guardian_name],
                    ["Lo lleva", reg.dropoff_name],
                    ["Lo busca", reg.pickup_name],
                    ["Teléfono 1", reg.phone_1],
                    ["Teléfono 2", reg.phone_2],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3">
                      <dt className="text-ink-faint">{k}</dt>
                      <dd className="text-right font-semibold text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
                {reg.notes && (
                  <p className="mt-2.5 rounded-2xl bg-cream-100/70 p-3 text-[13px] text-ink-soft">
                    <strong className="text-ink">Nota del padre:</strong> {reg.notes}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Tu nota interna</label>
                <textarea
                  className="input min-h-[76px] text-[14px]"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ej: pagó la mitad, falta el resto el lunes…"
                />
                <button
                  onClick={() =>
                    call(`/api/admin/registrations/${reg.id}`, "PATCH", { admin_notes: note })
                  }
                  className="btn-ghost mt-2 px-4 py-2.5 text-[13px]"
                >
                  Guardar nota
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

/* ============================== DÍAS ============================== */

function Dias({
  days,
  taken,
  call,
}: {
  days: Day[];
  taken: Record<string, { manana: number; tarde: number }>;
  call: (u: string, m: string, b?: unknown) => Promise<boolean>;
}) {
  return (
    <>
      <p className="mb-4 text-[14px] text-ink-soft">
        Cambia precios, cupos y horarios. Los cambios se reflejan al instante en el catálogo
        (las inscripciones ya hechas conservan el precio con el que se registraron).
      </p>
      <div className="space-y-3">
        {days.map((d) => (
          <DayEditor key={d.id} day={d} taken={taken[d.slug] ?? { manana: 0, tarde: 0 }} call={call} />
        ))}
      </div>
    </>
  );
}

function DayEditor({
  day,
  taken,
  call,
}: {
  day: Day;
  taken: { manana: number; tarde: number };
  call: (u: string, m: string, b?: unknown) => Promise<boolean>;
}) {
  const [f, setF] = useState({
    price_usd: String(day.price_usd),
    capacity_morning: String(day.capacity_morning),
    capacity_afternoon: String(day.capacity_afternoon),
    morning_start: day.morning_start ?? "",
    morning_end: day.morning_end ?? "",
    afternoon_start: day.afternoon_start ?? "",
    afternoon_end: day.afternoon_end ?? "",
    tagline: day.tagline,
    title: day.title,
  });
  const [saved, setSaved] = useState(false);
  const set = (k: keyof typeof f, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    setSaved(false);
  };

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-faint">
            {day.weekday_label} de agosto
          </div>
          <div className="font-display text-[19px] font-700 text-ink">{day.title}</div>
        </div>
        <button
          onClick={() => call(`/api/admin/days/${day.id}`, "PATCH", { is_active: !day.is_active })}
          className={`chip border ${
            day.is_active ? "border-sage/40 bg-sage/12 text-sage-dark" : "border-ink/15 bg-ink/6 text-ink-faint"
          }`}
        >
          {day.is_active ? "Visible en el catálogo" : "Oculto"}
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="label">Precio (USD)</label>
          <input className="input py-2.5 text-[15px]" inputMode="decimal" value={f.price_usd} onChange={(e) => set("price_usd", e.target.value)} />
        </div>
        <div>
          <label className="label">Cupos mañana ({taken.manana} usados)</label>
          <input className="input py-2.5 text-[15px]" inputMode="numeric" value={f.capacity_morning} onChange={(e) => set("capacity_morning", e.target.value)} />
        </div>
        <div>
          <label className="label">Cupos tarde ({taken.tarde} usados)</label>
          <input className="input py-2.5 text-[15px]" inputMode="numeric" value={f.capacity_afternoon} onChange={(e) => set("capacity_afternoon", e.target.value)} />
        </div>
        <div>
          <label className="label">Nombre corto</label>
          <input className="input py-2.5 text-[15px]" value={f.tagline} onChange={(e) => set("tagline", e.target.value)} />
        </div>
        <div>
          <label className="label">Mañana desde</label>
          <input className="input py-2.5 text-[15px]" value={f.morning_start} onChange={(e) => set("morning_start", e.target.value)} />
        </div>
        <div>
          <label className="label">Mañana hasta</label>
          <input className="input py-2.5 text-[15px]" value={f.morning_end} onChange={(e) => set("morning_end", e.target.value)} />
        </div>
        <div>
          <label className="label">Tarde desde</label>
          <input className="input py-2.5 text-[15px]" value={f.afternoon_start} onChange={(e) => set("afternoon_start", e.target.value)} />
        </div>
        <div>
          <label className="label">Tarde hasta</label>
          <input className="input py-2.5 text-[15px]" value={f.afternoon_end} onChange={(e) => set("afternoon_end", e.target.value)} />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button
          onClick={async () => {
            if (await call(`/api/admin/days/${day.id}`, "PATCH", f)) setSaved(true);
          }}
          className="btn-primary px-5 py-2.5 text-[14px]"
        >
          Guardar cambios
        </button>
        {saved && <span className="text-[13px] font-semibold text-sage-dark">✓ Guardado</span>}
      </div>
    </div>
  );
}

/* ============================ PAQUETES ============================ */

function Paquetes({
  packages,
  days,
  call,
}: {
  packages: Pkg[];
  days: Day[];
  call: (u: string, m: string, b?: unknown) => Promise<boolean>;
}) {
  const [nf, setNf] = useState({ name: "", description: "", badge: "Ahorra", price_usd: "", slugs: [] as string[] });

  const fullPrice = nf.slugs.reduce(
    (s, slug) => s + Number(days.find((d) => d.slug === slug)?.price_usd ?? 0),
    0
  );

  return (
    <>
      <p className="mb-4 text-[14px] text-ink-soft">
        Un paquete se aplica <strong className="text-ink">automáticamente</strong>: si un niño elige
        todos los días que incluye el paquete, se le cobra el precio del paquete en lugar de la suma
        de los días. Los paquetes activos también se muestran destacados arriba del catálogo.
      </p>

      <div className="space-y-3">
        {packages.map((p) => (
          <PkgEditor key={p.id} pkg={p} days={days} call={call} />
        ))}
      </div>

      <div className="card mt-5 border-2 border-dashed border-terracota/30 p-5">
        <h3 className="font-display text-[20px] font-700 text-ink">Crear un paquete nuevo</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Nombre *</label>
            <input className="input py-2.5 text-[15px]" placeholder="Ej: Semana completa" value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Precio total (USD) *</label>
            <input className="input py-2.5 text-[15px]" inputMode="decimal" placeholder="Ej: 75" value={nf.price_usd} onChange={(e) => setNf({ ...nf, price_usd: e.target.value })} />
          </div>
          <div>
            <label className="label">Descripción</label>
            <input className="input py-2.5 text-[15px]" placeholder="Los 5 talleres con precio especial" value={nf.description} onChange={(e) => setNf({ ...nf, description: e.target.value })} />
          </div>
          <div>
            <label className="label">Etiqueta</label>
            <input className="input py-2.5 text-[15px]" placeholder="Ahorra" value={nf.badge} onChange={(e) => setNf({ ...nf, badge: e.target.value })} />
          </div>
        </div>

        <div className="mt-3">
          <label className="label">Días incluidos * (mínimo 2)</label>
          <div className="flex flex-wrap gap-2">
            {days.map((d) => {
              const on = nf.slugs.includes(d.slug);
              return (
                <button
                  key={d.slug}
                  onClick={() =>
                    setNf({
                      ...nf,
                      slugs: on ? nf.slugs.filter((s) => s !== d.slug) : [...nf.slugs, d.slug],
                    })
                  }
                  className={`rounded-2xl border-2 px-3.5 py-2 text-[13px] font-bold transition ${
                    on ? "border-terracota bg-terracota/10 text-terracota-dark" : "border-cream-200 bg-white text-ink-faint"
                  }`}
                >
                  {d.weekday_label} · {usdExact(Number(d.price_usd))}
                </button>
              );
            })}
          </div>
          {nf.slugs.length > 0 && (
            <p className="mt-2 text-[13px] text-ink-soft">
              Por separado costaría <strong className="text-ink">{usdExact(fullPrice)}</strong>
              {Number(nf.price_usd) > 0 && (
                <>
                  {" "}· el cliente ahorraría{" "}
                  <strong className="text-sage-dark">
                    {usdExact(Math.max(0, fullPrice - Number(nf.price_usd)))}
                  </strong>
                </>
              )}
            </p>
          )}
        </div>

        <button
          onClick={async () => {
            const ok = await call("/api/admin/packages", "POST", {
              name: nf.name,
              description: nf.description,
              badge: nf.badge,
              price_usd: nf.price_usd,
              day_slugs: nf.slugs,
              is_active: true,
            });
            if (ok) setNf({ name: "", description: "", badge: "Ahorra", price_usd: "", slugs: [] });
          }}
          className="btn-primary mt-4 px-5 py-3 text-[14.5px]"
        >
          Crear paquete
        </button>
      </div>
    </>
  );
}

function PkgEditor({
  pkg,
  days,
  call,
}: {
  pkg: Pkg;
  days: Day[];
  call: (u: string, m: string, b?: unknown) => Promise<boolean>;
}) {
  const [price, setPrice] = useState(String(pkg.price_usd));
  const [slugs, setSlugs] = useState<string[]>(pkg.day_slugs);
  const full = slugs.reduce((s, sl) => s + Number(days.find((d) => d.slug === sl)?.price_usd ?? 0), 0);

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-display text-[19px] font-700 text-ink">{pkg.name}</div>
          <div className="text-[13px] text-ink-soft">{pkg.description}</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => call(`/api/admin/packages/${pkg.id}`, "PATCH", { is_active: !pkg.is_active })}
            className={`chip border ${
              pkg.is_active ? "border-sage/40 bg-sage/12 text-sage-dark" : "border-ink/15 bg-ink/6 text-ink-faint"
            }`}
          >
            {pkg.is_active ? "Activo" : "Inactivo"}
          </button>
          <button
            onClick={() => {
              if (confirm(`¿Borrar el paquete «${pkg.name}»?`))
                call(`/api/admin/packages/${pkg.id}`, "DELETE");
            }}
            className="text-[12.5px] font-semibold text-ink-faint underline"
          >
            Borrar
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-end gap-3">
        <div className="w-32">
          <label className="label">Precio (USD)</label>
          <input className="input py-2.5 text-[15px]" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div className="flex-1">
          <label className="label">Días incluidos</label>
          <div className="flex flex-wrap gap-1.5">
            {days.map((d) => {
              const on = slugs.includes(d.slug);
              return (
                <button
                  key={d.slug}
                  onClick={() => setSlugs(on ? slugs.filter((s) => s !== d.slug) : [...slugs, d.slug])}
                  className={`rounded-xl border px-2.5 py-1.5 text-[12px] font-bold ${
                    on ? "border-terracota bg-terracota/10 text-terracota-dark" : "border-cream-200 bg-white text-ink-faint"
                  }`}
                >
                  {d.weekday_label}
                </button>
              );
            })}
          </div>
        </div>
        <button
          onClick={() => call(`/api/admin/packages/${pkg.id}`, "PATCH", { price_usd: price, day_slugs: slugs })}
          className="btn-primary px-5 py-2.5 text-[14px]"
        >
          Guardar
        </button>
      </div>
      <p className="mt-2 text-[12.5px] text-ink-soft">
        Por separado: {usdExact(full)} · ahorro para el cliente:{" "}
        <strong className="text-sage-dark">{usdExact(Math.max(0, full - Number(price)))}</strong>
      </p>
    </div>
  );
}
