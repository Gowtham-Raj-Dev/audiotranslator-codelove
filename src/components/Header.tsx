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
    <header
      className={`no-print sticky top-0 z-50 w-full border-b transition-colors duration-300 ${scrolled || open ? "border-[color:var(--border)]" : "border-transparent"}`}
    >
      {/* blur on its own layer: a backdrop-filter on the header itself would trap the fixed mobile menu inside it */}
      <div aria-hidden className={`absolute inset-0 -z-10 transition-all duration-300 ${scrolled || open ? "bg-white/90 backdrop-blur-xl" : "bg-white/0"}`} />
      <div className="wrap flex h-14 items-center justify-between gap-3 sm:h-16">
        <a href="/" aria-label="Audio Translator home" className="shrink-0">
          <Logo />
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={active(l.href) ? "page" : undefined}
              className={`relative rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${
                active(l.href) ? "text-[color:var(--fg)]" : "text-[color:var(--muted)] hover:text-[color:var(--fg)]"
              }`}
            >
              {l.label}
              <span
                className={`absolute inset-x-3.5 -bottom-0.5 h-[2px] origin-left rounded-full bg-[color:var(--accent)] transition-transform duration-300 ${active(l.href) ? "scale-x-100" : "scale-x-0"}`}
              />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button onClick={openKeyDialog} className="btn btn-secondary h-9 px-3 text-[12.5px] sm:px-3.5 sm:text-[13px]" aria-label="Gemini key settings">
            <span className="relative flex h-2 w-2">
              {key ? <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /> : null}
              <span className={`relative inline-flex h-2 w-2 rounded-full ${key ? "bg-emerald-500" : "bg-[color:var(--border-strong)]"}`} />
            </span>
            <KeyRound className="hidden h-3.5 w-3.5 sm:block" />
            {key ? "Gemini on" : "Add free key"}
          </button>
          <button className="icon-btn lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-14 overflow-y-auto bg-white sm:top-16 lg:hidden">
          <div className="wrap animate-sheet grid gap-7 pb-10 pt-5 sm:grid-cols-2">
            <div>
              <p className="label px-1">Tools</p>
              <ul className="mt-3 space-y-1">
                {NAV_LINKS.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      className={`flex items-center justify-between rounded-2xl px-3 py-3 text-[15px] font-semibold transition-colors ${
                        active(l.href) ? "bg-[color:var(--accent-soft)] text-[color:var(--accent)]" : "hover:bg-[color:var(--card-alt)]"
                      }`}
                    >
                      {l.label} <ChevronRight className="h-4 w-4 opacity-40" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label px-1">By language</p>
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {LANDINGS.filter((l) => l.kind === "language").map((l) => (
                  <li key={l.slug}>
                    <a href={`/${l.slug}/`} className="block rounded-xl border border-[color:var(--border)] px-3 py-2.5 text-[13px] font-medium hover:border-[color:var(--border-strong)] hover:bg-[color:var(--card-alt)]">
                      {l.menu}
                    </a>
                  </li>
                ))}
              </ul>
              <a href={SISTER.url} target="_blank" rel="noopener" className="mt-5 flex items-center justify-between rounded-2xl border border-[color:var(--border)] p-4 text-[13.5px]">
                <span>
                  <span className="block font-semibold">Need Tamil text, not English?</span>
                  <span className="text-[color:var(--muted)]">Try {SISTER.name}</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
