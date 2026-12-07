import type { ReactNode } from "react";

/** Plain text pages (guide, about, privacy, terms, contact). */
export function SimplePage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="relative">
      <div className="hero-grid" />
      <div className="wrap relative max-w-3xl pb-16 pt-12 sm:pt-16">
        <div className="stagger">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 text-[32px] font-extrabold leading-tight sm:text-[44px]">{title}</h1>
          {intro ? <p className="mt-4 text-[16.5px] leading-relaxed text-[color:var(--muted)]">{intro}</p> : null}
        </div>
        <div className="prose-seo animate-fade-up mt-6" style={{ animationDelay: "0.15s" }}>
          {children}
        </div>
      </div>
    </section>
  );
}
