import { ArrowUpRight, AudioLines, Captions, Clock3, Columns2, Download, FileVideo, Globe2, KeyRound, Languages, Lock, MousePointerClick, Pencil, ShieldCheck, Sparkles, Upload, Volume2, Zap } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { JsonLd } from "@/components/JsonLd";
import { LANGUAGES } from "@/lib/engine/languages";
import { LANDINGS, type Faq } from "@/lib/landings";
import { SISTER } from "@/lib/site";

export function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="eyebrow justify-center">{eyebrow}</p>
      <h2 className="mt-3 text-[28px] font-extrabold leading-tight sm:text-[38px]">{title}</h2>
      {sub ? <p className="mt-4 text-[15.5px] leading-relaxed text-[color:var(--muted)]">{sub}</p> : null}
    </Reveal>
  );
}

export function HowItWorks() {
  const steps = [
    { icon: Upload, t: "Upload or record", d: "Drop a Tamil (or any) audio or video file, or record your voice right here." },
    { icon: Languages, t: "Translate", d: "Every line is translated into English (or 17 other languages), with the time it was said." },
    { icon: MousePointerClick, t: "Fix, voice, download", d: "Check each line next to the original, make English audio, download subtitles or the MP3." },
  ];
  return (
    <section className="py-20 sm:py-24">
      <SectionHead eyebrow="How it works" title="Three steps. No sign-up." />
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <Reveal key={s.t} delay={i * 0.08} className="card card-lift relative p-6">
            <span className="absolute right-5 top-5 font-mono text-[40px] font-bold leading-none text-[color:var(--card-alt)]">0{i + 1}</span>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[color:var(--accent-soft)] text-[color:var(--accent)]">
              <s.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-5 text-[18px] font-bold">{s.t}</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[color:var(--muted)]">{s.d}</p>
          </Reveal>
        ))}
      </div>
    </section>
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
  return (
    <section className="py-20 sm:py-24">
      <SectionHead eyebrow="Features" title="From Tamil speech to English, ready to share" sub="Built for creators, families, students and anyone with a recording in a language they need in English." />
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((f, i) => (
          <Reveal key={f.t} delay={(i % 4) * 0.06} className="card card-lift p-5">
            <f.icon className="h-5 w-5 text-[color:var(--accent)]" />
            <h3 className="mt-4 text-[15.5px] font-bold">{f.t}</h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[color:var(--muted)]">{f.d}</p>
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
      <div className="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2">
        <Reveal className="card p-6 sm:p-7">
          <span className="chip">
            <Zap className="h-3.5 w-3.5 text-amber-500" /> Free engine
          </span>
          <h3 className="mt-4 text-[22px] font-extrabold">Runs in your browser</h3>
          <ul className="mt-4 space-y-2.5 text-[14px] text-[color:var(--muted)]">
            {["No key, no account, nothing uploaded", "Translates straight into English only", "Rough for Tamil, better for Hindi and European languages", "No original-language column", "Model downloads once (240–560 MB), then works offline"].map((x) => (
              <li key={x} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--border-strong)]" />
                {x}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.08} className="card relative overflow-hidden border-[color:var(--accent-line)] p-6 shadow-[0_24px_60px_-30px_var(--accent)] sm:p-7">
          <span className="absolute right-5 top-5 rounded-full bg-[color:var(--accent)] px-2.5 py-1 text-[11px] font-bold text-white">Recommended</span>
          <span className="chip">
            <Sparkles className="h-3.5 w-3.5 text-[color:var(--accent)]" /> Gemini engine
          </span>
          <h3 className="mt-4 text-[22px] font-extrabold">Best translation</h3>
          <ul className="mt-4 space-y-2.5 text-[14px] text-[color:var(--muted)]">
            {["Natural English from Tamil and mixed speech", "Original text and translation side by side", "English plus 17 other target languages", "Uses your own free Google key (we never pay, you never pay)", "Audio goes from your browser straight to Google"].map((x) => (
              <li key={x} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--accent)]" />
                {x}
              </li>
            ))}
          </ul>
          <a href="/free-gemini-api-key/" className="btn btn-primary mt-6 h-11 px-5 text-[14px]">
            <KeyRound className="h-4 w-4" /> Get a free key in 1 minute
          </a>
        </Reveal>
      </div>
    </section>
  );
}

export function LanguagesStrip() {
  const list = LANGUAGES.filter((l) => l.id !== "auto");
  const row = [...list, ...list];
  return (
    <section className="py-16">
      <Reveal className="text-center">
        <p className="eyebrow justify-center">
          <Globe2 className="h-4 w-4" /> Translate from 20 languages
        </p>
      </Reveal>
      <div className="relative mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="marquee flex w-max gap-3">
          {row.map((l, i) => (
            <span key={i} className="chip !px-4 !py-2 !text-[13.5px]">
              <span className="font-bold text-[color:var(--fg)]">{l.native}</span>
              {l.native !== l.label ? <span>{l.label}</span> : null}
            </span>
          ))}
        </div>
      </div>
      <Reveal className="mt-8 flex flex-wrap justify-center gap-2">
        {LANDINGS.filter((l) => l.kind === "language").map((l) => (
          <a key={l.slug} href={`/${l.slug}/`} className="rounded-full border border-[color:var(--border)] px-3.5 py-1.5 text-[13px] font-medium text-[color:var(--muted)] transition-colors hover:border-[color:var(--accent-line)] hover:text-[color:var(--accent)]">
            {l.menu}
          </a>
        ))}
      </Reveal>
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
            <details className="faq card group px-5 py-4 open:shadow-[var(--shadow-md)]">
              <summary className="flex cursor-pointer items-center justify-between gap-4 text-[15.5px] font-semibold">
                {f.q}
                <span className="faq-icon flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[color:var(--card-alt)] text-[18px] leading-none text-[color:var(--muted)] transition-transform duration-300">+</span>
              </summary>
              <p className="faq-body mt-3 text-[14.5px] leading-relaxed text-[color:var(--muted)]">{f.a}</p>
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
      <Reveal className="relative overflow-hidden rounded-[28px] border border-[color:var(--border)] bg-[color:var(--bg-alt)] p-7 sm:p-10">
        <div className="hero-grid !opacity-40" />
        <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <p className="eyebrow !text-[#2563eb]">
              <AudioLines className="h-4 w-4" /> Sister tool
            </p>
            <h2 className="mt-3 text-[24px] font-extrabold sm:text-[30px]">Need the words in the same language?</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[color:var(--muted)]">
              {SISTER.name} writes down Tamil, Tanglish, English and Hindi speech exactly as spoken, with the time of every line. Video to text and MP3 extraction too.
            </p>
          </div>
          <a href={SISTER.url} target="_blank" rel="noopener" className="btn h-12 shrink-0 bg-[#2563eb] px-6 text-[15px] text-white shadow-[0_12px_28px_-12px_#2563eb] hover:bg-[#1d4ed8]">
            Open {SISTER.name} <ArrowUpRight className="h-4 w-4" />
          </a>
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
    <div className="stagger mt-8 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
      {items.map((x) => (
        <span key={x.t} className="chip">
          <x.icon className="h-3.5 w-3.5 text-[color:var(--accent)]" /> {x.t}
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
