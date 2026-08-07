export function Logo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect x="4" y="6" width="40" height="32" rx="4" fill="#FAF6EF" stroke="#2B2621" strokeWidth="2.2" />
      <path d="M11 30c3.6-8 6.6-11.5 9.6-11.5 3.4 0 4 6.4 7 6.4 2.4 0 4.2-3.2 6.4-8.4" stroke="#C2603D" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <circle cx="33.5" cy="14.5" r="2.6" fill="#D2A24C" />
      <path d="M18 38v4M30 38v4" stroke="#2B2621" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <div className="flex items-center gap-2.5">
      <Logo />
      <div className="leading-none">
        <div className="font-display text-[22px] font-700 tracking-tight text-ink">Lienzo</div>
        <div className="mt-0.5 text-[9.5px] font-bold uppercase tracking-[0.22em] text-ink-faint">
          Estudio de arte
        </div>
      </div>
    </div>
  );
}
