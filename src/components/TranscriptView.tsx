"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Clock3, Copy, Download, Languages, LocateFixed, Search, Undo2, UserRound, X } from "lucide-react";
import { clock, baseName, download } from "@/lib/engine/format";
import { EXPORTS, exportText, type ExportKind, type Which } from "@/lib/engine/exporters";
import { hasTamil, toTanglish } from "@/lib/engine/indic-text";
import type { Segment } from "@/lib/engine/types";
import { toast } from "@/components/Toast";

type Props = {
  segments: Segment[];
  onChange: (s: Segment[]) => void;
  active: number;
  onSeek: (t: number) => void;
  fileName: string;
  /** Show each line's translation next to it (translator). */
  dual?: { from: string; to: string };
  actions?: ReactNode;
};

export function TranscriptView({ segments, onChange, active, onSeek, fileName, dual, actions }: Props) {
  const [q, setQ] = useState("");
  const [times, setTimes] = useState(true);
  const [follow, setFollow] = useState(true);
  const [undo, setUndo] = useState<Segment[] | null>(null);
  const list = useRef<HTMLDivElement>(null);

  const speakers = useMemo(() => [...new Set(segments.map((s) => s.speaker).filter(Boolean))] as string[], [segments]);
  const tamil = useMemo(() => segments.some((s) => hasTamil(s.text)), [segments]);
  const words = useMemo(() => segments.reduce((n, s) => n + s.text.split(/\s+/).filter(Boolean).length, 0), [segments]);
  const hits = useMemo(() => (q ? segments.filter((s) => match(s, q)).length : 0), [segments, q]);

  // keep the playing line in view (inside the list only, never the whole page)
  useEffect(() => {
    if (!follow || active < 0 || !list.current) return;
    if (list.current.contains(document.activeElement) && (document.activeElement as HTMLElement)?.isContentEditable) return;
    const el = list.current.querySelector<HTMLElement>(`[data-i="${active}"]`);
    if (!el) return;
    const box = list.current;
    const top = el.offsetTop - box.offsetTop;
    if (top < box.scrollTop + 40 || top > box.scrollTop + box.clientHeight - 90) box.scrollTo({ top: top - box.clientHeight / 3, behavior: "smooth" });
  }, [active, follow]);

  const edit = (i: number, field: "text" | "translation", value: string) => {
    if ((segments[i][field] ?? "") === value) return;
    const next = segments.slice();
    next[i] = { ...next[i], [field]: value };
    onChange(next);
  };

  const renameSpeaker = (name: string) => {
    const to = prompt(`New name for “${name}”`, name)?.trim();
    if (!to || to === name) return;
    onChange(segments.map((s) => (s.speaker === name ? { ...s, speaker: to } : s)));
  };

  const doTanglish = () => {
    setUndo(segments);
    onChange(segments.map((s) => (hasTamil(s.text) ? { ...s, text: toTanglish(s.text) } : s)));
    toast("Changed to Tanglish");
  };

  const copy = async (which: Which) => {
    await navigator.clipboard.writeText(exportText(segments, times ? "txt-times" : "txt", which));
    toast("Copied to clipboard");
  };

  return (
    <div className="box flex min-w-0 flex-col">
      {/* toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[color:var(--border)] p-3">
        <div className="relative min-w-[150px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--subtle)]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the text" className="field h-10 pl-9 pr-16 text-[13.5px]" aria-label="Search the text" />
          {q ? (
            <span className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1 text-[11.5px] text-[color:var(--subtle)]">
              {hits}
              <button className="icon-btn h-6 w-6" onClick={() => setQ("")} aria-label="Clear search">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ) : null}
        </div>
        <Toggle on={times} set={setTimes} icon={<Clock3 className="h-4 w-4" />} label="Times" />
        <Toggle on={follow} set={setFollow} icon={<LocateFixed className="h-4 w-4" />} label="Follow" />
        {tamil && !dual ? (
          <button className="btn btn-secondary h-10 px-3 text-[13px]" onClick={doTanglish} title="Write Tamil lines in English letters">
            <Languages className="h-4 w-4" /> Tanglish
          </button>
        ) : null}
        {undo ? (
          <button
            className="btn btn-ghost h-10 px-3 text-[13px]"
            onClick={() => {
              onChange(undo);
              setUndo(null);
            }}
          >
            <Undo2 className="h-4 w-4" /> Undo
          </button>
        ) : null}
      </div>

      {/* lines */}
      <div ref={list} className="relative max-h-[62vh] min-h-[260px] overflow-y-auto p-2 sm:p-3">
        {dual ? (
          <div className="sticky top-0 z-10 mb-1 hidden grid-cols-[auto_1fr_1fr] items-center gap-3 rounded-full bg-white/95 px-3 py-2 backdrop-blur sm:grid">
            <span className="w-14" />
            <span className="w-fit rounded-full bg-[color:var(--bubble)] px-3 py-1 text-[12px] font-bold text-[color:var(--muted)]">{dual.from}</span>
            <span className="w-fit rounded-full bg-[color:var(--accent)] px-3 py-1 text-[12px] font-bold text-white">{dual.to}</span>
          </div>
        ) : null}
        {segments.map((s, i) => {
          const dim = q && !match(s, q);
          return (
            <div
              key={s.id}
              data-i={i}
              data-active={i === active}
              className={`seg animate-fade-in ${dim ? "opacity-35" : ""} ${dual ? "sm:!grid-cols-[auto_1fr_1fr]" : ""}`}
              style={!times ? { gridTemplateColumns: "1fr" } : undefined}
            >
              {times ? (
                <button className="seg-time" onClick={() => onSeek(s.start)} title="Play from here">
                  {clock(s.start)}
                </button>
              ) : null}
              <div className="min-w-0">
                {s.speaker ? (
                  <button onClick={() => renameSpeaker(s.speaker!)} className="mb-0.5 inline-flex items-center gap-1 rounded-full text-[12px] font-bold text-[color:var(--accent)] hover:underline" title="Rename speaker">
                    <UserRound className="h-3 w-3" /> {s.speaker}
                  </button>
                ) : null}
                <Editable text={s.text} q={q} onCommit={(v) => edit(i, "text", v)} onFocus={() => onSeek(s.start)} />
              </div>
              {dual ? (
                <div className={`min-w-0 ${times ? "col-start-2 sm:col-start-auto" : ""}`}>
                  <Editable text={s.translation ?? ""} q={q} onCommit={(v) => edit(i, "translation", v)} className="seg-tr font-medium" />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* footer actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--border)] p-3">
        <p className="text-[12.5px] text-[color:var(--subtle)]">
          {segments.length} lines · {words.toLocaleString()} words{speakers.length ? ` · ${speakers.length} speakers` : ""} · click a line to edit
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <CopyButton dual={!!dual} onCopy={copy} />
          <DownloadMenu segments={segments} fileName={fileName} dual={!!dual} />
        </div>
      </div>
    </div>
  );
}

const match = (s: Segment, q: string) => `${s.text} ${s.translation ?? ""} ${s.speaker ?? ""}`.toLowerCase().includes(q.toLowerCase());

function Editable({ text, q, onCommit, onFocus, className = "" }: { text: string; q: string; onCommit: (v: string) => void; onFocus?: () => void; className?: string }) {
  if (q) {
    const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
    return <p className={`seg-text ${className}`}>{parts.map((p, i) => (p.toLowerCase() === q.toLowerCase() ? <mark key={i} className="hit">{p}</mark> : p))}</p>;
  }
  return (
    <p
      key={text}
      className={`seg-text ${className}`}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      onFocus={onFocus}
      onBlur={(e) => onCommit(e.currentTarget.innerText.replace(/\s+/g, " ").trim())}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          (e.currentTarget as HTMLElement).blur();
        }
      }}
    >
      {text}
    </p>
  );
}

function Toggle({ on, set, icon, label }: { on: boolean; set: (v: boolean) => void; icon: ReactNode; label: string }) {
  return (
    <button
      onClick={() => set(!on)}
      aria-pressed={on}
      className={`btn h-10 px-3 text-[13px] ${on ? "border border-[color:var(--accent-line)] bg-[color:var(--accent-soft)] text-[color:var(--accent)]" : "btn-secondary"}`}
    >
      {icon} <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function CopyButton({ dual, onCopy }: { dual: boolean; onCopy: (w: Which) => void }) {
  const [done, setDone] = useState(false);
  const run = (w: Which) => {
    onCopy(w);
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  };
  return (
    <button className="btn btn-secondary h-10 px-3.5 text-[13px]" onClick={() => run(dual ? "translation" : "text")}>
      {done ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />} Copy{dual ? " English" : ""}
    </button>
  );
}

function DownloadMenu({ segments, fileName, dual }: { segments: Segment[]; fileName: string; dual: boolean }) {
  const [open, setOpen] = useState(false);
  const [which, setWhich] = useState<Which>(dual ? "translation" : "text");
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open]);

  const save = (kind: ExportKind) => {
    const meta = EXPORTS.find((e) => e.id === kind)!;
    const name = baseName(fileName);
    const suffix = which === "translation" ? "-english" : which === "both" ? "-both" : "";
    const body = exportText(segments, kind, which, name);
    download(new Blob([kind === "doc" ? "﻿" + body : body], { type: meta.mime }), `${name}${suffix}${kind === "txt-times" ? "-times" : ""}.${meta.ext}`);
    setOpen(false);
    toast(`Downloaded ${meta.label}`);
  };

  return (
    <div ref={root} className="relative">
      <button className="btn btn-primary h-10 px-4 text-[13px]" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Download className="h-4 w-4" /> Download <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="animate-pop absolute bottom-full right-0 z-30 mb-2 w-[270px] rounded-[26px] border border-[color:var(--border)] bg-white p-2 shadow-[var(--shadow-lg)]">
          {dual ? (
            <div className="m-1 mb-2 grid grid-cols-3 gap-1 rounded-full bg-[color:var(--card-alt)] p-1 text-[12px] font-bold">
              {(["translation", "text", "both"] as Which[]).map((w) => (
                <button key={w} onClick={() => setWhich(w)} className={`rounded-full py-1.5 transition-colors ${which === w ? "bg-white text-[color:var(--accent-hover)] shadow-sm" : "text-[color:var(--muted)]"}`}>
                  {w === "translation" ? "English" : w === "text" ? "Original" : "Both"}
                </button>
              ))}
            </div>
          ) : null}
          {EXPORTS.map((e) => (
            <button key={e.id} onClick={() => save(e.id)} className="flex w-full flex-col rounded-[18px] px-3.5 py-2 text-left transition-colors hover:bg-[color:var(--accent-soft)]">
              <span className="text-[13.5px] font-semibold">{e.label}</span>
              <span className="text-[12px] text-[color:var(--subtle)]">{e.hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
