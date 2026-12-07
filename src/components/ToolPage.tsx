import type { ReactNode } from "react";
import { HeroDemo } from "@/components/HeroDemo";
import { TrustRow } from "@/components/Sections";

/** Top of every tool page: headline on the left, live preview on the right, the tool right under it. */
export function ToolPage({ eyebrow, h1, intro, children, demo = true }: { eyebrow: string; h1: ReactNode; intro: string; children: ReactNode; demo?: boolean }) {
  return (
    <section className="relative">
      <div className="hero-grid" />
      <div className="wrap relative pb-6 pt-10 sm:pt-14">
        <div className={`grid items-center gap-10 ${demo ? "lg:grid-cols-[1.1fr_1fr]" : ""}`}>
          <div className={`stagger ${demo ? "text-center lg:text-left" : "mx-auto max-w-3xl text-center"}`}>
            <p className={`eyebrow ${demo ? "justify-center lg:justify-start" : "justify-center"}`}>
              <span className="relative hidden h-2 w-2 shrink-0 sm:flex">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[color:var(--accent)] opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[color:var(--accent)]" />
              </span>
              {eyebrow}
            </p>
            <h1 className="mt-4 text-[34px] font-extrabold leading-[1.08] sm:text-[48px] lg:text-[54px]">{h1}</h1>
            <p className={`mt-5 text-[16px] leading-relaxed text-[color:var(--muted)] sm:text-[17.5px] ${demo ? "mx-auto max-w-xl lg:mx-0" : "mx-auto max-w-2xl"}`}>{intro}</p>
            <div className={demo ? "" : "flex justify-center"}>
              <TrustRow />
            </div>
          </div>
          {demo ? (
            <div className="animate-fade-up hidden lg:block" style={{ animationDelay: "0.2s" }}>
              <HeroDemo />
            </div>
          ) : null}
        </div>
        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </section>
  );
}
