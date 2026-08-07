import Link from "next/link";
import { Wordmark } from "./Brand";

export function TopBar({ back, title }: { back?: string; title?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-cream-200/80 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-2xl items-center gap-3 px-5">
        {back ? (
          <Link
            href={back}
            aria-label="Volver"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/12 bg-white/70 active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </Link>
        ) : null}
        {title ? (
          <div className="min-w-0">
            <div className="eyebrow">Plan vacacional</div>
            <h1 className="truncate font-display text-[19px] font-700 leading-tight text-ink">{title}</h1>
          </div>
        ) : (
          <Link href="/"><Wordmark /></Link>
        )}
      </div>
    </header>
  );
}
