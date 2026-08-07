export type AccentKey = "terracota" | "sage" | "gold" | "indigo" | "graphite";

export const ACCENTS: Record<
  AccentKey,
  { ring: string; bg: string; text: string; solid: string; soft: string; dot: string; grad: string }
> = {
  terracota: {
    ring: "border-terracota/45", bg: "bg-terracota/10", text: "text-terracota-dark",
    solid: "bg-terracota", soft: "bg-terracota-light/45", dot: "bg-terracota",
    grad: "from-terracota/22 via-terracota-light/25 to-transparent",
  },
  sage: {
    ring: "border-sage/45", bg: "bg-sage/10", text: "text-sage-dark",
    solid: "bg-sage", soft: "bg-sage-light/45", dot: "bg-sage",
    grad: "from-sage/22 via-sage-light/25 to-transparent",
  },
  gold: {
    ring: "border-gold/45", bg: "bg-gold/12", text: "text-gold-dark",
    solid: "bg-gold", soft: "bg-gold-light/50", dot: "bg-gold",
    grad: "from-gold/25 via-gold-light/30 to-transparent",
  },
  indigo: {
    ring: "border-indigo/45", bg: "bg-indigo/10", text: "text-indigo-dark",
    solid: "bg-indigo", soft: "bg-indigo-light/45", dot: "bg-indigo",
    grad: "from-indigo/22 via-indigo-light/25 to-transparent",
  },
  graphite: {
    ring: "border-graphite/45", bg: "bg-graphite/10", text: "text-graphite-dark",
    solid: "bg-graphite", soft: "bg-graphite-light/45", dot: "bg-graphite",
    grad: "from-graphite/22 via-graphite-light/28 to-transparent",
  },
};

export const accent = (k: string) => ACCENTS[(k as AccentKey) in ACCENTS ? (k as AccentKey) : "terracota"];

/** Ilustración decorativa por tipo de taller. */
export function DayGlyph({ slug, className = "h-14 w-14" }: { slug: string; className?: string }) {
  const common = { fill: "none", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (slug.includes("grafito"))
    return (
      <svg viewBox="0 0 40 40" className={className} stroke="currentColor" {...common}>
        <path d="M8 32l3-8L27 8l5 5L16 29l-8 3z" /><path d="M24 11l5 5" /><path d="M11 24l5 5" />
      </svg>
    );
  if (slug.includes("ceramica"))
    return (
      <svg viewBox="0 0 40 40" className={className} stroke="currentColor" {...common}>
        <path d="M13 10h14l-2 5c3 2 4 5 4 9 0 5-4 8-9 8s-9-3-9-8c0-4 1-7 4-9l-2-5z" />
        <path d="M16 24c2-1.6 3.4 1.4 5.4-.2" /><circle cx="24" cy="20" r="1.1" fill="currentColor" />
      </svg>
    );
  if (slug.includes("acuarela"))
    return (
      <svg viewBox="0 0 40 40" className={className} stroke="currentColor" {...common}>
        <path d="M20 6c4 6 7 9.6 7 13.6 0 4-3.2 7.4-7 7.4s-7-3.4-7-7.4C13 15.6 16 12 20 6z" />
        <path d="M9 33c3-2 5 2 8 0s5 2 8 0 4 1 6 0" /><path d="M17 20c1.6 1.8 3.6-1 5.4.8" />
      </svg>
    );
  if (slug.includes("lienzo"))
    return (
      <svg viewBox="0 0 40 40" className={className} stroke="currentColor" {...common}>
        <rect x="7" y="8" width="26" height="20" rx="2" /><path d="M11 24c3-6 5-8.6 7-8.6 2.4 0 3 4.6 5.2 4.6 1.8 0 3-2.4 4.8-6" />
        <circle cx="27" cy="14" r="1.6" fill="currentColor" /><path d="M14 28v5M26 28v5" />
      </svg>
    );
  return (
    <svg viewBox="0 0 40 40" className={className} stroke="currentColor" {...common}>
      <path d="M9 20h22v9a3 3 0 01-3 3H12a3 3 0 01-3-3v-9z" />
      <path d="M11 20c0-4.4 4-8 9-8s9 3.6 9 8" />
      <path d="M14 12c0-2 1.4-2.4 1.4-4M20 11c0-2 1.4-2.4 1.4-4M26 12c0-2 1.4-2.4 1.4-4" />
    </svg>
  );
}
