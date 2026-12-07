"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Volume2 } from "lucide-react";

/** A small looping preview: each Tamil line lights up, then its English meaning types in and is "spoken". */
const LINES = [
  { t: "00:00", from: "வணக்கம் எல்லாருக்கும்!", to: "Hello everyone!" },
  { t: "00:03", from: "இன்னைக்கு ஒரு சின்ன tip சொல்றேன்.", to: "Today I'll share a small tip." },
  { t: "00:07", from: "இது ரொம்ப easy-ஆ இருக்கும்.", to: "It's going to be really easy." },
  { t: "00:10", from: "கடைசி வரைக்கும் பாருங்க.", to: "Watch till the end." },
];

export function HeroDemo() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % LINES.length), 2400);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="panel relative mx-auto w-full max-w-[540px] overflow-hidden p-4 sm:p-5" aria-hidden="true">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[color:var(--accent)] text-white shadow-[0_8px_20px_-8px_var(--accent)]">
          <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-current">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
        <div className="flex h-10 flex-1 items-center gap-[3px]">
          {Array.from({ length: 40 }).map((_, k) => (
            <span
              key={k}
              className="wave-bar flex-1 rounded-full"
              style={{
                height: `${30 + Math.abs(Math.sin(k * 0.7)) * 70}%`,
                animationDelay: `${(k % 7) * 0.09}s`,
                background: k / 40 <= (i + 1) / LINES.length ? "var(--accent)" : "var(--border-strong)",
                transition: "background-color .4s",
              }}
            />
          ))}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-1 text-[11px] font-bold uppercase tracking-wider text-[color:var(--muted)]">
        <span>Tamil</span>
        <ArrowRight className="h-3.5 w-3.5 text-[color:var(--accent)]" />
        <span>English</span>
      </div>
      <div className="mt-2 space-y-1.5">
        {LINES.map((l, k) => (
          <div key={l.t} className="seg !grid-cols-[auto_1fr_1fr] items-start gap-3" data-active={k === i} style={{ opacity: k <= i ? 1 : 0.4, transition: "opacity .4s" }}>
            <span className="seg-time">{l.t}</span>
            <span className="text-[13.5px] leading-snug">{l.from}</span>
            <span className={`flex items-start gap-1.5 text-[13.5px] font-medium leading-snug ${k === i ? "typing" : ""}`} key={k === i ? `on-${i}` : "off"}>
              {k <= i ? l.to : ""}
              {k === i ? <Volume2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[color:var(--accent)]" /> : null}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
