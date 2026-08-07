import type { Config } from "tailwindcss";

/** Permite usar cualquier nivel de opacidad: bg-terracota/12, border-ink/15, etc. */
const opacity = Object.fromEntries(
  Array.from({ length: 101 }, (_, i) => [String(i), String(i / 100)])
);

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      opacity,
      /** Permite font-400 … font-900 además de font-bold, font-semibold, etc. */
      fontWeight: Object.fromEntries(
        [300, 400, 500, 600, 700, 800, 900].map((w) => [String(w), String(w)])
      ),
      colors: {
        cream: { DEFAULT: "#FAF6EF", 100: "#F6EFE3", 200: "#EFE4D3" },
        ink: { DEFAULT: "#2B2621", soft: "#5C544A", faint: "#8C8175" },
        terracota: { DEFAULT: "#C2603D", dark: "#A34A2B", light: "#E8B9A5" },
        sage: { DEFAULT: "#7A8B6B", dark: "#5D6C51", light: "#C7D2BC" },
        gold: { DEFAULT: "#D2A24C", dark: "#B0842F", light: "#F0DCB4" },
        indigo: { DEFAULT: "#4E5D78", dark: "#3A465C", light: "#B9C3D4" },
        graphite: { DEFAULT: "#5A5854", dark: "#3F3E3B", light: "#C6C3BD" },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(43,38,33,.04), 0 8px 24px -12px rgba(43,38,33,.18)",
        lift: "0 2px 4px rgba(43,38,33,.06), 0 18px 40px -16px rgba(43,38,33,.28)",
        bar: "0 -8px 32px -12px rgba(43,38,33,.25)",
      },
      borderRadius: { xl2: "1.25rem", xl3: "1.75rem" },
      keyframes: {
        "fade-up": { "0%": { opacity: "0", transform: "translateY(14px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "slide-up": { "0%": { transform: "translateY(120%)" }, "100%": { transform: "translateY(0)" } },
        pop: { "0%": { transform: "scale(.85)" }, "60%": { transform: "scale(1.06)" }, "100%": { transform: "scale(1)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },
      animation: {
        "fade-up": "fade-up .55s cubic-bezier(.22,1,.36,1) both",
        "slide-up": "slide-up .4s cubic-bezier(.22,1,.36,1) both",
        pop: "pop .28s ease-out",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
