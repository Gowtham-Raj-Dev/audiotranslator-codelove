import { ArrowUpRight, Lock, Mail, ShieldCheck } from "lucide-react";
import { HeartButton } from "@/components/HeartButton";
import { ContactLinks, CONTACT_EMAIL } from "@/components/ContactLinks";
import { Logo } from "@/components/Logo";
import { SITE, NAV_LINKS, NETWORK_LINKS, SISTER } from "@/lib/site";
import { LANDINGS } from "@/lib/landings";

const linkCls = "group inline-flex items-center gap-1 rounded-full text-sm font-medium text-[color:var(--muted)] transition-colors hover:text-[color:var(--accent-hover)]";
const pillCls = "inline-flex items-center rounded-full border border-[color:var(--border)] bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[color:var(--muted)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[color:var(--accent-line)] hover:bg-[color:var(--accent-soft)] hover:text-[color:var(--accent-hover)]";
const arrow = <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />;

export function Footer() {
  const tools = [...NAV_LINKS.map((l) => ({ label: l.label, href: l.href })), ...LANDINGS.filter((l) => l.kind === "use").map((l) => ({ label: l.menu, href: `/${l.slug}/` }))];
  const langs = LANDINGS.filter((l) => l.kind === "language").map((l) => ({ label: l.menu, href: `/${l.slug}/` }));
  return (
    <footer className="no-print relative z-10 mt-12 w-full">
      <div className="wrap pb-8">
        <div className="relative overflow-hidden rounded-[36px] border border-[color:var(--border)] bg-[color:var(--bg-alt)] p-6 sm:rounded-[40px] sm:p-10">
          <div aria-hidden className="blob blob-a -right-24 -top-24 h-72 w-72" />
          <div className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="max-w-sm sm:col-span-2 lg:col-span-1">
            <a href="/" aria-label="Audio Translator home">
              <Logo />
            </a>
            <p className="mt-4 text-sm leading-relaxed text-[color:var(--muted)]">
              Translate audio or video in any of 20 languages into English text, subtitles and an English voice. Free, private, and it runs in your browser.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip chip-soft">
                <ShieldCheck className="h-3.5 w-3.5" /> No uploads to us
              </span>
              <span className="chip chip-soft">
                <Lock className="h-3.5 w-3.5" /> No sign-up
              </span>
            </div>
          </div>

          <FooterCol title="Tools" links={tools} />
          <FooterCol title="By language" links={langs} />

          <div>
            <h3 className="font-display text-[15px] font-bold">Get in touch</h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a href="/about/" className={linkCls}>
                  About Audio Translator
                </a>
              </li>
              <li>
                <a href="/contact/" className={linkCls}>
                  Contact
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className={linkCls}>
                  <Mail className="h-3.5 w-3.5" /> Email us
                </a>
              </li>
              <li>
                <a href={SISTER.url} target="_blank" rel="noopener" className={linkCls}>
                  {SISTER.name} {arrow}
                </a>
              </li>
              <li>
                <a href="https://gowtham.codelove.in" target="_blank" rel="noopener noreferrer" className={linkCls}>
                  About the maker {arrow}
                </a>
              </li>
              <li>
                <a href={SITE.brandUrl} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  CodeLove home {arrow}
                </a>
              </li>
            </ul>
          </div>
          </div>
        </div>

        {/* CodeLove network, same as every CodeLove site */}
        <div className="mt-10 grid gap-10 px-1 lg:grid-cols-[1fr_auto] lg:items-start">
          <nav aria-label="CodeLove network">
            <h3 className="font-display text-[15px] font-bold">CodeLove network</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {NETWORK_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} title={l.title} target="_blank" rel="noopener" className={pillCls}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="max-w-[260px] lg:justify-self-end">
            <a href="https://codelove.in" target="_blank" rel="noopener noreferrer" aria-label="CodeLove: codelove.in" className="block w-fit transition-opacity hover:opacity-85">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/codelove/codelove-footer-on-light.png" alt="CodeLove" width={704} height={144} loading="lazy" className="h-12 w-auto" />
            </a>
            <p className="mt-4 text-sm leading-relaxed text-[color:var(--muted)]">CodeLove makes free web tools, apps and games for creators, students and developers — simple to use, no hidden fees.</p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-full border border-[color:var(--border)] px-5 py-4 text-sm text-[color:var(--muted)] max-sm:rounded-[28px] sm:flex-row sm:px-6">
          <p className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>
              © {new Date().getFullYear()} {SITE.name}. All rights reserved.
            </span>
            <a href="/privacy/" className="transition-colors hover:text-[color:var(--fg)]">
              Privacy
            </a>
            <a href="/terms/" className="transition-colors hover:text-[color:var(--fg)]">
              Terms
            </a>
          </p>
          <p className="inline-flex flex-wrap items-center justify-center gap-1.5">
            Built with <HeartButton /> by{" "}
            <a href="https://gowtham.codelove.in" target="_blank" rel="noopener noreferrer" className="font-medium text-[color:var(--fg)]">
              Gowtham
            </a>
            <span className="hidden opacity-50 sm:inline">•</span>
            <a href="https://codelove.in" target="_blank" rel="noopener noreferrer" className="font-medium text-[color:var(--fg)]">
              CodeLove
            </a>
            <span className="opacity-50">•</span>
            <ContactLinks className="text-[color:var(--fg)]" />
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: readonly { label: string; href: string }[] }) {
  return (
    <div>
      <h3 className="font-display text-[15px] font-bold">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} className={linkCls}>
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
