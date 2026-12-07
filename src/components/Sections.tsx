import { ArrowRight, ArrowUpRight, AudioLines, Captions, Check, Columns2, Download, FileVideo, Globe2, KeyRound, Languages, Lock, MousePointerClick, Pencil, ShieldCheck, Sparkles, Upload, Volume2, Zap } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { JsonLd } from "@/components/JsonLd";
import { LANGUAGES } from "@/lib/engine/languages";
import { LANDINGS, type Faq } from "@/lib/landings";
import { SISTER } from "@/lib/site";

export function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 text-[30px] font-extrabold leading-[1.1] sm:text-[44px]">{title}</h2>
      {sub ? <p className="mt-4 text-[15.5px] leading-relaxed text-[color:var(--muted)] sm:text-[16.5px]">{sub}</p> : null}
    </Reveal>
  );
}

const TINTS = ["#ecfbf1", "#eefaf6", "#f3fbea"];

export function HowItWorks() {
  const steps = [
    { icon: Upload, t: "Upload or record", d: "Drop a Tamil (or any) audio or video file, or record your voice right here." },
    { icon: Languages, t: "Translate", d: "Every line is translated into English (or 17 other languages), with the time it was said." },
    { icon: MousePointerClick, t: "Fix, voice, download", d: "Check each line next to the original, make English audio, download subtitles or the MP3." },
  ];
  return (
    <section className="py-20 sm:py-24">
      <SectionHead eyebrow="How it works" title="Three steps. No sign-up." />
      <div className="mt-12 grid gap-4 md:grid-cols-3 md:gap-6">
        {steps.map((s, i) => (
          <Reveal key={s.t} delay={i * 0.08} className="relative">
            <div className="tile h-full border-transparent p-7 sm:p-8" style={{ background: TINTS[i] }}>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-[color:var(--accent-hover)] shadow-[var(--shadow-sm)]">Step {i + 1}</span>
                <span className="tile-icon h-14 w-14 bg-white shadow-[var(--shadow-md)]">
                  <s.icon className="h-6 w-6" />
                </span>
              </div>
              <h3 className="mt-8 text-[23px] font-bold">{s.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[color:var(--muted)]">{s.d}</p>
            </div>
            {i < steps.length - 1 ? (
              <span aria-hidden className="absolute -right-[30px] top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[color:var(--border)] bg-white text-[color:var(--accent)] shadow-[var(--shadow-md)] md:flex">
                <ArrowRight className="h-4 w-4" />
              </span>
            ) : null}
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** Sound bars for an illustration: deterministic heights so the server and browser draw the same thing. */
function Bars({ n, seed, className, style }: { n: number; seed: number; className: string; style?: React.CSSProperties }) {
  return (
    <span className="flex h-full w-full items-center gap-[2px]" style={style}>
      {Array.from({ length: n }).map((_, k) => (
        <span key={k} className={`flex-1 rounded-full ${className}`} style={{ height: `${28 + Math.abs(Math.sin(k * 0.9 + seed)) * 72}%` }} />
      ))}
    </span>
  );
}

function SyncArt() {
  const slots = [
    { at: 0, w: 24, t: "00:00" },
    { at: 31, w: 30, t: "00:03" },
    { at: 68, w: 28, t: "00:07" },
  ];
  return (
    <div className="relative mt-8 rounded-[24px] bg-white/12 p-4 ring-1 ring-white/20 sm:p-5">
      <div className="grid grid-cols-[64px_1fr] items-center gap-x-3 gap-y-3 text-[11.5px] font-bold text-white/80">
        <span>Original</span>
        <span className="relative h-9">
          {slots.map((s, i) => (
            <span key={i} className="absolute inset-y-0" style={{ left: `${s.at}%`, width: `${s.w}%` }}>
              <Bars n={12} seed={i * 2} className="bg-white/45" />
            </span>
          ))}
        </span>
        <span>English</span>
        <span className="relative h-9">
          {slots.map((s, i) => (
            <span key={i} className="absolute inset-y-0" style={{ left: `${s.at}%`, width: `${s.w - 3}%` }}>
              <Bars n={11} seed={i * 3 + 1} className="bg-white" />
            </span>
          ))}
        </span>
        <span />
        <span className="relative h-4">
          {slots.map((s) => (
            <span key={s.t} className="absolute top-0 font-mono text-[10.5px] text-white/75" style={{ left: `${s.at}%` }}>
              {s.t}
            </span>
          ))}
        </span>
      </div>
      {/* dotted guides: each English line starts where the original did */}
      <div aria-hidden className="pointer-events-none absolute bottom-9 left-[calc(64px+12px+16px)] right-4 top-3 sm:left-[calc(64px+12px+20px)] sm:right-5">
        {slots.map((s) => (
          <span key={s.t} className="absolute inset-y-0 border-l-2 border-dashed border-white/40" style={{ left: `${s.at}%` }} />
        ))}
      </div>
    </div>
  );
}

export function Features() {
  const items = [
    { icon: Columns2, t: "Side by side", d: "Original words on the left, English on the right, with the time of every line." },
    { icon: Sparkles, t: "Meaning, not word by word", d: "Natural English that keeps names, tone and jokes. Mixed Tamil-English speech is fine." },
    { icon: Volume2, t: "English audio", d: "Nine natural male and female voices, made free on your device. MP3 or WAV." },
    { icon: FileVideo, t: "Video to English audio", d: "The sound is taken out of your video and translated. The English audio stays in sync with the video." },
    { icon: Captions, t: "English subtitles", d: "SRT and VTT with the right timing for YouTube, CapCut and Premiere. Two-language subtitles too." },
    { icon: Pencil, t: "Edit in place", d: "Fix any line with a click. Your edits go into every download and the voice." },
    { icon: Download, t: "TXT, SRT, Word", d: "English only, original only, or both together: pick what goes into the file." },
    { icon: Lock, t: "Private", d: "No account. Your files never reach our server: Google with your own key, everything else on your device." },
  ];
  const [side, meaning, audio, video, ...rest] = items;
  return (
    <section className="py-20 sm:py-24">
      <SectionHead eyebrow="Features" title="From Tamil speech to English, ready to share" sub="Built for creators, families, students and anyone with a recording in a language they need in English." />
      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* the highlight: English audio that stays in time with the original */}
        <Reveal className="md:col-span-2 lg:row-span-2">
          <div className="tile h-full border-transparent bg-[color:var(--accent)] p-7 text-white shadow-[var(--shadow-glow)] sm:p-9">
            <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <div aria-hidden className="absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white/[0.07]" />
            <div className="relative">
              <div className="flex flex-wrap items-center gap-2">
                <span className="tile-icon bg-white text-[color:var(--accent)]">
                  <audio.icon className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-white/18 px-3.5 py-1.5 text-[12.5px] font-bold ring-1 ring-white/25">In sync with the original</span>
              </div>
              <h3 className="mt-6 text-[30px] font-extrabold leading-tight sm:text-[38px]">{audio.t}</h3>
              <p className="mt-3 max-w-md text-[15.5px] leading-relaxed text-white/85">{audio.d}</p>
              <SyncArt />
              <div aria-hidden className="mt-5 flex flex-col gap-2">
                <span className="bubble w-fit !rounded-bl-[8px] bg-white/15 !text-[13.5px] text-white ring-1 ring-white/20">வணக்கம் எல்லாருக்கும்!</span>
                <span className="bubble ml-auto flex w-fit items-center gap-2.5 !rounded-br-[8px] bg-white !text-[13.5px] font-semibold text-[color:var(--accent-hover)] shadow-[0_12px_24px_-14px_rgba(0,0,0,0.4)]">
                  Hello everyone!
                  <span className="flex h-3.5 items-center gap-[2px]">
                    {[0, 0.2, 0.1, 0.3, 0.15].map((d, i) => (
                      <span key={i} className="wave-bar h-full w-[2.5px] rounded-full bg-[color:var(--accent)]" style={{ animationDelay: `${d}s` }} />
                    ))}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.06}>
          <div className="tile h-full p-6">
            <span className="tile-icon">
              <side.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-5 text-[18px] font-bold">{side.t}</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[color:var(--muted)]">{side.d}</p>
            <div aria-hidden className="mt-4 flex flex-col gap-1.5">
              <span className="bubble bubble-in w-fit !px-3 !py-1.5 !text-[12.5px]">வணக்கம்!</span>
              <span className="bubble bubble-out ml-auto w-fit !px-3 !py-1.5 !text-[12.5px]">Hello!</span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <div className="tile h-full p-6">
            <span className="tile-icon">
              <meaning.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-5 text-[18px] font-bold">{meaning.t}</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[color:var(--muted)]">{meaning.d}</p>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="md:col-span-2">
          <div className="tile flex h-full flex-col gap-5 border-transparent bg-[color:var(--accent-soft)] p-6 sm:flex-row sm:items-center sm:p-7">
            <div className="flex-1">
              <span className="tile-icon bg-white">
                <video.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-[19px] font-bold">{video.t}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[color:var(--muted)]">{video.d}</p>
            </div>
            <div aria-hidden className="flex items-center gap-2 self-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[color:var(--muted)] shadow-[var(--shadow-sm)]">
                <FileVideo className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[color:var(--accent)]" />
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[color:var(--accent)] shadow-[var(--shadow-sm)]">
                <AudioLines className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-[color:var(--accent)]" />
              <span className="bubble bubble-out !rounded-full !px-4 !py-2.5 text-[13px] font-extrabold">EN</span>
            </div>
          </div>
        </Reveal>

        {rest.map((f, i) => (
          <Reveal key={f.t} delay={i * 0.06}>
            <div className="tile h-full p-6">
              <span className="tile-icon">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-[17px] font-bold">{f.t}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[color:var(--muted)]">{f.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function EngineCompare() {
  return (
    <section className="py-20 sm:py-24" id="engines">
      <SectionHead eyebrow="Two engines" title="Free on your device, or best with Gemini" sub="Both are free for you. Gemini is the one to use for Tamil." />
      <div className="relative mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2 md:gap-6">
        <Reveal>
          <div className="h-full rounded-[32px] border-2 border-[color:var(--border)] bg-white p-6 transition-colors hover:border-[color:var(--border-strong)] sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="chip">
                <Zap className="h-3.5 w-3.5 text-amber-500" /> Free engine
              </span>
              <span aria-hidden className="h-7 w-7 rounded-full border-2 border-[color:var(--border-strong)] bg-white" />
            </div>
            <h3 className="mt-5 text-[25px] font-extrabold">Runs in your browser</h3>
            <ul className="mt-5 space-y-3 text-[14.5px] text-[color:var(--muted)]">
              {["No key, no account, nothing uploaded", "Translates straight into English only", "Rough for Tamil, better for Hindi and European languages", "No original-language column", "Model downloads once (240–560 MB), then works offline"].map((x) => (
                <li key={x} className="flex gap-3">
                  <span className="mt-[3px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color:var(--card-alt)] text-[color:var(--subtle)]">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="relative h-full rounded-[32px] border-2 border-[color:var(--accent)] bg-[linear-gradient(180deg,var(--accent-soft),#fff_70%)] p-6 shadow-[var(--shadow-lg)] sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <span className="chip !border-[color:var(--accent-line)]">
                <Sparkles className="h-3.5 w-3.5 text-[color:var(--accent)]" /> Gemini engine
              </span>
              <span className="flex items-center gap-2">
                <span className="rounded-full bg-[color:var(--accent)] px-3 py-1 text-[11.5px] font-bold text-white">Recommended</span>
                <span aria-hidden className="flex h-7 w-7 items-center justify-center rounded-full bg-[color:var(--accent)] text-white shadow-[var(--shadow-glow)]">
                  <Check className="h-4 w-4" strokeWidth={3} />
                </span>
              </span>
            </div>
            <h3 className="mt-5 text-[25px] font-extrabold">Best translation</h3>
            <ul className="mt-5 space-y-3 text-[14.5px] text-[color:var(--muted)]">
              {["Natural English from Tamil and mixed speech", "Original text and translation side by side", "English plus 17 other target languages", "Uses your own free Google key (we never pay, you never pay)", "Audio goes from your browser straight to Google"].map((x) => (
                <li key={x} className="flex gap-3">
                  <span className="mt-[3px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color:var(--accent)] text-white">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
            <a href="/free-gemini-api-key/" className="btn btn-primary mt-7 h-12 px-6 text-[14.5px]">
              <KeyRound className="h-4 w-4" /> Get a free key in 1 minute
            </a>
          </div>
        </Reveal>
        {/* the "or" between the two choices */}
        <span aria-hidden className="absolute left-1/2 top-1/2 z-10 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[color:var(--border)] bg-white font-display text-[15px] font-bold text-[color:var(--muted)] shadow-[var(--shadow-md)] md:flex">
          or
        </span>
      </div>
    </section>
  );
}

/** A cloud of language bubbles in a few sizes. */
const SIZES = ["px-6 py-3.5 text-[18px]", "px-4 py-2.5 text-[14.5px]", "px-5 py-3 text-[16px]", "px-3.5 py-2 text-[13.5px]"];

export function LanguagesStrip() {
  const list = LANGUAGES.filter((l) => l.id !== "auto");
  return (
    <section className="relative py-16 sm:py-20">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="blob blob-b animate-drift left-1/2 top-1/2 h-[520px] w-[820px] -translate-x-1/2 -translate-y-1/2" />
      </div>
      <div className="wrap relative">
        <Reveal className="text-center">
          <p className="eyebrow no-dot">
            <Globe2 className="h-4 w-4" /> Translate from 20 languages
          </p>
        </Reveal>
        <Reveal className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {list.map((l, i) => {
            const hero = l.id === "tamil";
            return (
              <span
                key={l.id}
                className={`inline-flex items-center gap-2 rounded-full font-semibold transition-transform duration-300 hover:-translate-y-1 hover:rotate-[-2deg] ${hero ? "px-7 py-4 text-[20px]" : SIZES[i % SIZES.length]} ${
                  hero
                    ? "bg-[color:var(--accent)] text-white shadow-[var(--shadow-glow)]"
                    : i % 3 === 0
                      ? "bg-[color:var(--accent-soft)] text-[color:var(--fg)]"
                      : "border border-[color:var(--border)] bg-white text-[color:var(--fg)] shadow-[var(--shadow-sm)]"
                }`}
              >
                <span className="font-bold">{l.native}</span>
                {l.native !== l.label ? <span className={`text-[0.82em] font-medium ${hero ? "text-white/80" : "text-[color:var(--subtle)]"}`}>{l.label}</span> : null}
              </span>
            );
          })}
        </Reveal>
        <Reveal className="mt-10 flex flex-wrap justify-center gap-2">
          {LANDINGS.filter((l) => l.kind === "language").map((l) => (
            <a key={l.slug} href={`/${l.slug}/`} className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--accent-line)] bg-white px-4 py-2 text-[13.5px] font-semibold text-[color:var(--accent-hover)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[color:var(--accent)] hover:text-white">
              {l.menu} <ArrowRight className="h-3.5 w-3.5" />
            </a>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function FaqSection({ faqs, title = "Questions people ask" }: { faqs: Faq[]; title?: string }) {
  return (
    <section className="py-20 sm:py-24">
      <SectionHead eyebrow="FAQ" title={title} />
      <div className="mx-auto mt-10 max-w-3xl space-y-3">
        {faqs.map((f, i) => (
          <Reveal key={f.q} delay={Math.min(i, 5) * 0.04}>
            <details className="faq group border border-[color:var(--border)] bg-white px-5 py-3.5 sm:px-6">
              <summary className="flex cursor-pointer items-center justify-between gap-4 py-0.5 text-[15.5px] font-bold">
                {f.q}
                <span className="faq-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[color:var(--accent-soft)] text-[20px] font-medium leading-none text-[color:var(--accent)]">+</span>
              </summary>
              <p className="faq-body mt-3 pb-1.5 text-[14.5px] leading-relaxed text-[color:var(--muted)]">{f.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
    </section>
  );
}

export function SisterCta() {
  return (
    <section className="py-16">
      <Reveal className="relative overflow-hidden rounded-[36px] border border-[color:var(--border)] bg-white p-7 shadow-[var(--shadow-lg)] sm:p-10 lg:p-12">
        <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,#e8efff_0%,rgba(232,239,255,0)_70%)]" />
        <div aria-hidden className="absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-[radial-gradient(circle,#e7f9ee_0%,rgba(231,249,238,0)_70%)]" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div className="max-w-xl">
            <p className="eyebrow no-dot !bg-[#eff4ff] !text-[#2563eb]">
              <AudioLines className="h-4 w-4" /> Sister tool
            </p>
            <h2 className="mt-4 text-[26px] font-extrabold leading-tight sm:text-[34px]">Need the words in the same language?</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[color:var(--muted)]">
              {SISTER.name} writes down Tamil, Tanglish, English and Hindi speech exactly as spoken, with the time of every line. Video to text and MP3 extraction too.
            </p>
            <a href={SISTER.url} target="_blank" rel="noopener" className="btn mt-6 h-12 bg-[#2563eb] px-6 text-[15px] text-white shadow-[0_16px_32px_-14px_#2563eb] hover:bg-[#1d4ed8]">
              Open {SISTER.name} <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
          {/* the same line, kept in Tamil */}
          <div aria-hidden className="hidden w-[300px] flex-col gap-2.5 rounded-[28px] border border-[color:var(--border)] bg-white p-4 shadow-[var(--shadow-md)] md:flex">
            <div className="flex items-end gap-2">
              <span className="avatar bg-[color:var(--bubble)] text-[color:var(--muted)]">த</span>
              <span className="bubble bubble-in !text-[13px]">வணக்கம் எல்லாருக்கும்!</span>
            </div>
            <div className="flex items-end justify-end gap-2">
              <span className="bubble !rounded-br-[8px] bg-[#2563eb] !text-[13px] text-white">
                <span className="mb-0.5 block font-mono text-[10px] text-white/75">00:00</span>
                வணக்கம் எல்லாருக்கும்!
              </span>
              <span className="avatar bg-[#2563eb] text-white">த</span>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function TrustRow() {
  const items = [
    { icon: ShieldCheck, t: "No uploads to us" },
    { icon: Lock, t: "No sign-up" },
    { icon: Zap, t: "Free forever" },
    { icon: Volume2, t: "English audio free" },
  ];
  return (
    <div className="stagger mt-7 flex flex-wrap items-center justify-center gap-2">
      {items.map((x) => (
        <span key={x.t} className="chip !py-1.5 !pl-1.5 !pr-3.5 !text-[13px]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[color:var(--accent-soft)] text-[color:var(--accent)]">
            <x.icon className="h-3.5 w-3.5" />
          </span>
          {x.t}
        </span>
      ))}
    </div>
  );
}

/** Long-form text for a page, kept under the tool. */
export function Prose({ sections }: { sections: { h2: string; p: string[] }[] }) {
  return (
    <section className="py-16">
      <Reveal className="prose-seo mx-auto max-w-3xl">
        {sections.map((s) => (
          <div key={s.h2}>
            <h2>{s.h2}</h2>
            {s.p.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        ))}
      </Reveal>
    </section>
  );
}
