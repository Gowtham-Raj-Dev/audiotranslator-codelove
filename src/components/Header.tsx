"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronRight, KeyRound, Menu, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { openKeyDialog, useGeminiKey } from "@/components/KeyDialog";
import { NAV_LINKS, SISTER } from "@/lib/site";
import { LANDINGS } from "@/lib/landings";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname() || "/";
  const key = useGeminiKey();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className="no-print sticky top-0 z-50 w-full px-3 pt-3 sm:px-4 sm:pt-4">
      {/* the floating capsule; the mobile sheet below is its sibling so it can cover the whole screen */}
      <div
        className={`relative z-10 mx-auto flex h-14 max-w-[1140px] items-center justify-between gap-3 rounded-full border pl-3 pr-2 transition-[box-shadow,border-color] duration-300 sm:h-[60px] sm:pl-4 ${
          scrolled || open ? "border-[color:var(--border)] shadow-[0_14px_36px_-18px_rgba(22,120,60,0.35)]" : "border-[color:var(--border)] shadow-[0_8px_24px_-20px_rgba(22,120,60,0.3)]"
        }`}
      >
        {/* blur on its own layer: a backdrop-filter on the header itself would trap the fixed mobile menu inside it */}
        <div aria-hidden className={`absolute inset-0 -z-10 rounded-full transition-colors duration-300 ${scrolled || open ? "bg-white/85 backdrop-blur-xl" : "bg-white"}`} />
        <a href="/" aria-label="Audio Translator home" className="shrink-0">
          <Logo />
        </a>

        <nav className="hidden items-center gap-1 rounded-full bg-[color:var(--card-alt)] p-1 lg:flex" aria-label="Main">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={active(l.href) ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-[13.5px] font-semibold transition-all duration-200 ${
                active(l.href) ? "bg-white text-[color:var(--accent-hover)] shadow-[0_4px_12px_-6px_rgba(22,120,60,0.45)]" : "text-[color:var(--muted)] hover:bg-white/70 hover:text-[color:var(--fg)]"
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={openKeyDialog}
            className={`btn h-10 px-3.5 text-[12.5px] sm:h-11 sm:px-4 sm:text-[13px] ${key ? "border border-[color:var(--accent-line)] bg-[color:var(--accent-soft)] text-[color:var(--accent-hover)]" : "btn-primary"}`}
            aria-label="Gemini key settings"
          >
            <span className="relative flex h-2 w-2">
              {key ? <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /> : null}
              <span className={`relative inline-flex h-2 w-2 rounded-full ${key ? "bg-emerald-500" : "bg-white/80"}`} />
            </span>
            <KeyRound className="hidden h-3.5 w-3.5 sm:block" />
            {key ? "Gemini on" : "Add free key"}
          </button>
          <button
            className="icon-btn h-10 w-10 border border-[color:var(--border)] lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="fixed inset-0 overflow-y-auto bg-white pt-[84px] sm:pt-[92px] lg:hidden">
          <div aria-hidden className="blob blob-a -right-24 -top-10 h-72 w-72" />
          <div className="wrap animate-sheet relative grid gap-7 pb-10 pt-3 sm:grid-cols-2">
            <div>
              <p className="label px-2">Tools</p>
              <ul className="mt-3 space-y-2">
                {NAV_LINKS.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between rounded-full border px-5 py-3.5 text-[15px] font-bold transition-colors ${
                        active(l.href) ? "border-transparent bg-[color:var(--accent)] text-white shadow-[var(--shadow-glow)]" : "border-[color:var(--border)] hover:bg-[color:var(--accent-soft)]"
                      }`}
                    >
                      {l.label} <ChevronRight className="h-4 w-4 opacity-60" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label px-2">By language</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {LANDINGS.filter((l) => l.kind === "language").map((l) => (
                  <li key={l.slug}>
                    <a href={`/${l.slug}/`} className="block rounded-full bg-[color:var(--accent-soft)] px-4 py-2.5 text-[13.5px] font-semibold text-[color:var(--accent-hover)] transition-colors hover:bg-[color:var(--accent-tint)]">
                      {l.menu}
                    </a>
                  </li>
                ))}
              </ul>
              <a href={SISTER.url} target="_blank" rel="noopener" className="mt-5 flex items-center justify-between gap-3 rounded-[28px] border border-[color:var(--border)] p-4 pl-5 text-[13.5px] transition-colors hover:border-[#2563eb]/40">
                <span>
                  <span className="block font-bold">Need text in the same language?</span>
                  <span className="text-[color:var(--muted)]">Try {SISTER.name}</span>
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eff4ff] text-[#2563eb]">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
