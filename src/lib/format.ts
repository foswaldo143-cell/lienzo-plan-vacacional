export const usd = (n: number) =>
  "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");

export const usdExact = (n: number) => "$" + (Math.round(n * 100) / 100).toFixed(2);

export const shiftLabel = (s: "manana" | "tarde") =>
  s === "manana" ? "Turno mañana" : "Turno tarde";

export const shiftForAge = (age: number): "manana" | "tarde" =>
  age >= 10 ? "tarde" : "manana";

export const ageGroupLabel = (s: "manana" | "tarde") =>
  s === "manana" ? "7 a 9 años" : "10 años o más";

export function dayHours(
  d: { morning_start: string | null; morning_end: string | null; afternoon_start: string | null; afternoon_end: string | null },
  shift: "manana" | "tarde"
) {
  return shift === "manana"
    ? `${d.morning_start ?? "—"} a ${d.morning_end ?? "—"}`
    : `${d.afternoon_start ?? "—"} a ${d.afternoon_end ?? "—"}`;
}
