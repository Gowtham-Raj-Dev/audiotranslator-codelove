import type { ReactNode } from "react";
import { ArrowRight, MessageCircle } from "lucide-react";
import { HeroDemo } from "@/components/HeroDemo";
import { TrustRow } from "@/components/Sections";

/** Top of every tool page: a centred headline with the language pair, a little chat preview, and the tool right under it. */
export function ToolPage({ eyebrow, h1, intro, children, demo = true, from = "Any language" }: { eyebrow: string; h1: ReactNode; intro: string; children: ReactNode; demo?: boolean; from?: string }) {
  return (
    <section className="relative">
      {/* soft green blobs on the white page */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-28 h-[880px] overflow-hidden">
        <div className="blob blob-a animate-drift -left-40 top-0 h-[460px] w-[460px]" />
        <div className="blob blob-b animate-drift -right-32 top-48 h-[420px] w-[420px]" style={{ animationDelay: "-6s" }} />
        <span className="dot-bubble animate-float left-[8%] top-[46%] hidden h-5 w-5 lg:block" />
        <span className="dot-bubble animate-float right-[12%] top-[18%] hidden h-8 w-8 lg:block" style={{ animationDelay: "0.8s" }} />
        <span className="dot-bubble animate-float right-[6%] top-[58%] hidden h-3.5 w-3.5 lg:block" style={{ animationDelay: "1.6s" }} />
      </div>

      <div className="wrap relative pb-6 pt-8 sm:pt-12">
        <div className="stagger mx-auto max-w-4xl text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--accent-line)] bg-white py-1.5 pl-1.5 pr-4 text-[14px] font-bold shadow-[var(--shadow-md)]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[color:var(--accent)] text-white">
                <MessageCircle className="h-3.5 w-3.5" />
              </span>
              <span>{from}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[color:var(--accent)]" />
              <span className="text-[color:var(--accent-hover)]">English</span>
            </span>
            <span className="text-[13px] font-semibold text-[color:var(--muted)]">{eyebrow}</span>
          </div>
          <h1 className="hero-title mt-5 text-[38px] font-extrabold leading-[1.04] sm:mt-6 sm:text-[56px] lg:text-[66px]">{h1}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-relaxed text-[color:var(--muted)] sm:text-[18px]">{intro}</p>
          <div className="flex justify-center">
            <TrustRow />
          </div>
        </div>
        {demo ? (
          <div className="animate-fade-up mx-auto mt-10 hidden max-w-[600px] md:block" style={{ animationDelay: "0.25s" }}>
            <HeroDemo />
          </div>
        ) : null}
        <div className="mt-8 sm:mt-10">{children}</div>
      </div>
    </section>
  );
}
