import type { Day, Registration } from "./types";
import { usdExact, shiftLabel, dayHours, ageGroupLabel } from "./format";

export const WA_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "584226392711";

/** Arma el mensaje predeterminado que el padre enviará por WhatsApp. */
export function buildWhatsappMessage(reg: Registration, days: Day[]) {
  const byslug = new Map(days.map((d) => [d.slug, d]));
  const L: string[] = [];

  L.push(`Hola Lienzo! Quiero confirmar la inscripcion al Plan Vacacional de Arte.`);
  L.push(``);
  L.push(`*Codigo:* ${reg.code}`);
  L.push(`*Representante:* ${reg.guardian_name}`);
  L.push(``);

  (reg.children ?? []).forEach((c, i) => {
    const n = (reg.children ?? []).length > 1 ? ` ${i + 1}` : "";
    L.push(`*NINO${n}:* ${c.full_name} (${c.age} anos)`);
    L.push(`Turno: ${shiftLabel(c.shift).toLowerCase()} - ${ageGroupLabel(c.shift)}`);
    L.push(`Alergias: ${c.allergies?.trim() ? c.allergies.trim() : "ninguna"}`);
    L.push(`Talleres:`);
    for (const slug of c.day_slugs) {
      const d = byslug.get(slug);
      if (!d) continue;
      L.push(
        `  - ${d.weekday_label}: ${d.tagline} (${dayHours(d, c.shift)}) ${usdExact(Number(d.price_usd))}`
      );
    }
    if (c.package_name) L.push(`Paquete aplicado: ${c.package_name}`);
    if (Number(c.discount_usd) > 0)
      L.push(
        `Subtotal: ${usdExact(Number(c.base_usd))} - ${Number(c.discount_percent)}% = ${usdExact(Number(c.subtotal_usd))}`
      );
    else L.push(`Subtotal: ${usdExact(Number(c.subtotal_usd))}`);
    L.push(``);
  });

  if (Number(reg.discount_usd) > 0) {
    L.push(`Precio sin descuento: ${usdExact(Number(reg.base_usd))}`);
    L.push(`Descuento aplicado: -${usdExact(Number(reg.discount_usd))}`);
  }
  L.push(`*TOTAL A PAGAR: ${usdExact(Number(reg.total_usd))}* (en Bs a tasa BCV)`);
  L.push(``);
  L.push(`*Datos de seguridad*`);
  L.push(`Lo lleva: ${reg.dropoff_name}`);
  L.push(`Lo busca: ${reg.pickup_name}`);
  L.push(`Telefono 1: ${reg.phone_1}`);
  L.push(`Telefono 2: ${reg.phone_2}`);
  if (reg.notes?.trim()) L.push(`Nota: ${reg.notes.trim()}`);
  L.push(``);
  L.push(`Quedo a la espera de los datos para realizar el pago. Gracias!`);

  return L.join("\n");
}

export function whatsappUrl(message: string, number = WA_NUMBER) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
