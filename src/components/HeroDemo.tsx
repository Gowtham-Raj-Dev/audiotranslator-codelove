"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Captions, Music2 } from "lucide-react";

/**
 * A small looping chat: a line in some language pops in on the left, the translator "types",
 * then the English reply pops in on the right and is "spoken". Each line is a different language.
 */
const LINES = [
  { t: "00:00", lang: "Hindi", mark: "हि", from: "नमस्ते दोस्तों, कैसे हो?", to: "Hi friends, how are you?" },
  { t: "00:03", lang: "Spanish", mark: "Es", from: "Hoy les comparto un truco.", to: "Today I'm sharing a trick with you." },
  { t: "00:07", lang: "Tamil", mark: "த", from: "இது ரொம்ப easy-ஆ இருக்கும்.", to: "It's going to be really easy." },
  { t: "00:10", lang: "Japanese", mark: "日", from: "最後まで見てね。", to: "Watch till the end." },
];
/** steps per line: 0 original line appears · 1 typing · 2–3 English shown and spoken */
const PER = 4;
const TOTAL = LINES.length * PER + 2;

export function HeroDemo() {
  const [{ step, cycle }, setState] = useState({ step: 2, cycle: 0 });
  useEffect(() => {
    const t = setInterval(() => setState((s) => (s.step + 1 >= TOTAL ? { step: 0, cycle: s.cycle + 1 } : { step: s.step + 1, cycle: s.cycle })), 950);
    return () => clearInterval(t);
  }, []);

  const current = Math.min(LINES.length - 1, Math.floor(step / PER));
  const done = step >= LINES.length * PER;

  return (
    <div className="relative" aria-hidden="true">
      {/* floating stickers around the chat (wide screens only) */}
      <span className="animate-float absolute -left-36 top-16 z-10 hidden items-center gap-2 rounded-full border border-[color:var(--border)] bg-white px-4 py-2.5 text-[13px] font-bold shadow-[var(--shadow-md)] xl:inline-flex">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[color:var(--accent-soft)] text-[color:var(--accent)]">
          <Captions className="h-4 w-4" />
        </span>
        English subtitles
      </span>
      <span className="animate-float absolute -right-36 bottom-14 z-10 hidden items-center gap-2 rounded-full border border-[color:var(--border)] bg-white px-4 py-2.5 text-[13px] font-bold shadow-[var(--shadow-md)] xl:inline-flex" style={{ animationDelay: "1.2s" }}>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[color:var(--accent-soft)] text-[color:var(--accent)]">
          <Music2 className="h-4 w-4" />
        </span>
        English audio, in sync
      </span>

      <div className="panel relative overflow-hidden">
        {/* top bar: the original audio, filling up line by line */}
        <div className="flex items-center gap-3 border-b border-[color:var(--border)] px-4 py-3 sm:px-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[color:var(--accent)] text-white shadow-[var(--shadow-glow)]">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-current">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <div className="flex h-8 flex-1 items-center gap-[3px]">
            {Array.from({ length: 36 }).map((_, k) => (
              <span
                key={k}
                className="wave-bar flex-1 rounded-full"
                style={{
                  height: `${30 + Math.abs(Math.sin(k * 0.7)) * 70}%`,
                  animationDelay: `${(k % 7) * 0.09}s`,
                  background: k / 36 <= (done ? 1 : (current + (step % PER) / PER) / LINES.length) ? "var(--accent)" : "var(--border-strong)",
                  transition: "background-color .4s",
                }}
              />
            ))}
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-[color:var(--accent-soft)] px-3 py-1.5 text-[12px] font-bold text-[color:var(--accent-hover)] sm:inline-flex">
            <span key={`${cycle}-${current}`} className="animate-bubble inline-block">{done ? "Any language" : LINES[current].lang}</span> <ArrowRight className="h-3 w-3" /> EN
          </span>
        </div>

        {/* the conversation */}
        <div className="flex h-[236px] flex-col justify-end gap-2.5 overflow-hidden px-4 pb-4 pt-2 [mask-image:linear-gradient(to_bottom,transparent,#000_22%)] sm:px-5">
          {LINES.map((l, k) => {
            const base = k * PER;
            if (step < base) return null;
            const typing = step === base + 1;
            const shown = step >= base + 2;
            const speaking = shown && k === current && !done;
            return (
              <div key={`${cycle}-${k}`} className="flex flex-col gap-2.5">
                <div className="animate-bubble flex items-end gap-2">
                  <span className="avatar bg-[color:var(--bubble)] text-[color:var(--muted)]" title={l.lang}>{l.mark}</span>
                  <p className="bubble bubble-in">
                    <span className="mb-0.5 block font-mono text-[10.5px] font-semibold text-[color:var(--subtle)]">
                      {l.t} · {l.lang}
                    </span>
                    {l.from}
                  </p>
                </div>
                {typing ? (
                  <div className="animate-bubble-r flex items-end justify-end gap-2">
                    <span className="bubble bubble-out flex items-center gap-1.5 !py-3.5 text-white/90">
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                    </span>
                    <span className="avatar bg-[color:var(--accent)] text-white">En</span>
                  </div>
                ) : null}
                {shown ? (
                  <div className="animate-bubble-r flex items-end justify-end gap-2">
                    <p className="bubble bubble-out font-medium">
                      {l.to}
                      {speaking ? (
                        <span className="mt-1.5 flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold text-white">
                          <span className="flex h-3.5 items-center gap-[2px]">
                            {[0, 0.2, 0.1, 0.3, 0.15].map((d, i) => (
                              <span key={i} className="wave-bar h-full w-[2.5px] rounded-full bg-white" style={{ animationDelay: `${d}s` }} />
                            ))}
                          </span>
                          speaking
                        </span>
                      ) : null}
                    </p>
                    <span className="avatar bg-[color:var(--accent)] text-white">En</span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
