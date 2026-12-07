import type { ReactNode } from "react";

/** Plain text pages (guide, about, privacy, terms, contact). */
export function SimplePage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="relative">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-28 h-[640px] overflow-hidden">
        <div className="blob blob-a animate-drift -left-40 top-0 h-[420px] w-[420px]" />
        <div className="blob blob-b animate-drift -right-32 top-36 h-[360px] w-[360px]" style={{ animationDelay: "-6s" }} />
      </div>
      <div className="wrap relative max-w-3xl pb-16 pt-12 sm:pt-16">
        <div className="stagger">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 text-[34px] font-extrabold leading-[1.08] sm:text-[48px]">{title}</h1>
          {intro ? <p className="mt-4 text-[16.5px] leading-relaxed text-[color:var(--muted)]">{intro}</p> : null}
        </div>
        <div className="prose-seo animate-fade-up mt-6" style={{ animationDelay: "0.15s" }}>
          {children}
        </div>
      </div>
    </section>
  );
}
