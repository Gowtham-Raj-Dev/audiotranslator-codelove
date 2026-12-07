"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, Download, FileAudio, FileVideo, Languages, Loader2, RefreshCw, Sparkles, X, Zap } from "lucide-react";
import { DropZone } from "@/components/DropZone";
import { Player } from "@/components/Player";
import { TranscriptView } from "@/components/TranscriptView";
import { VoicePanel } from "@/components/VoicePanel";
import { Select, Segmented } from "@/components/Select";
import { openKeyDialog, useGeminiKey } from "@/components/KeyDialog";
import { toast } from "@/components/Toast";
import { LANGUAGES, getLanguage, languageName } from "@/lib/engine/languages";
import { decodeSpeech, extractAudio, isVideoFile, peaks as makePeaks, RATE } from "@/lib/engine/media";
import { geminiTranscribe } from "@/lib/engine/gemini";
import { freeTranscribe } from "@/lib/engine/whisper";
import { cleanCaptionText, indicToTamil } from "@/lib/engine/indic-text";
import { baseName, bytes, clock, download } from "@/lib/engine/format";
import type { Engine, Segment } from "@/lib/engine/types";

type Stage = "pick" | "ready" | "working" | "done";

export const TARGETS = ["English", "Hindi", "Tamil", "Telugu", "Malayalam", "Kannada", "Bengali", "Marathi", "Urdu", "Arabic", "Spanish", "French", "German", "Portuguese", "Indonesian", "Japanese", "Korean", "Chinese"];

const SOURCES = LANGUAGES.filter((l) => l.id !== "tanglish");

export function Translator({ defaultSource = "auto", defaultTarget = "English", videoFirst = false }: { defaultSource?: string; defaultTarget?: string; videoFirst?: boolean }) {
  const key = useGeminiKey();
  const [stage, setStage] = useState<Stage>("pick");
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [source, setSource] = useState(defaultSource);
  const [target, setTarget] = useState(defaultTarget);
  const [engine, setEngine] = useState<Engine>("gemini");
  const [progress, setProgress] = useState({ pct: 0, stage: "" });
  const [segments, setSegments] = useState<Segment[]>([]);
  const [usedEngine, setUsedEngine] = useState<Engine>("gemini");
  const [error, setError] = useState("");
  const [peaks, setPeaks] = useState<number[] | null>(null);
  const [detected, setDetected] = useState("");
  const [time, setTime] = useState(0);
  const [audioBusy, setAudioBusy] = useState(false);
  const media = useRef<HTMLMediaElement | null>(null);
  const abort = useRef<AbortController | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const partial = useRef<Segment[]>([]);

  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  const video = file ? isVideoFile(file) : false;
  const freeOk = target === "English";
  const realEngine: Engine = freeOk ? engine : "gemini";

  const pick = (f: File) => {
    setFile(f);
    setUrl(URL.createObjectURL(f));
    setSegments([]);
    setPeaks(null);
    setError("");
    setDetected("");
    setDuration(0);
    setStage("ready");
    const probe = document.createElement(isVideoFile(f) ? "video" : "audio");
    probe.preload = "metadata";
    probe.onloadedmetadata = () => Number.isFinite(probe.duration) && setDuration(probe.duration);
    probe.src = URL.createObjectURL(f);
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const reset = () => {
    abort.current?.abort();
    setFile(null);
    setUrl("");
    setSegments([]);
    setStage("pick");
    setError("");
  };

  const start = async () => {
    if (!file) return;
    if (realEngine === "gemini" && !key) return openKeyDialog();
    const ac = new AbortController();
    abort.current = ac;
    setStage("working");
    setError("");
    setSegments([]);
    partial.current = [];
    setUsedEngine(realEngine);
    setProgress({ pct: 2, stage: "Reading the file…" });
    try {
      const samples = await decodeSpeech(file, (s, pct) => setProgress({ pct: pct ?? 6, stage: s }));
      if (ac.signal.aborted) throw new DOMException("Stopped", "AbortError");
      setDuration(samples.length / RATE);
      setPeaks(makePeaks(samples, 72));
      const onProgress = (pct: number, s: string) => setProgress({ pct, stage: s.replace("is listening", "is listening and translating") });
      const onPartial = (segs: Segment[]) => {
        partial.current = polish(segs, source);
        setSegments(partial.current);
      };
      let out: Segment[];
      if (realEngine === "gemini") {
        setProgress({ pct: 11, stage: "Sending to Gemini…" });
        const r = await geminiTranscribe(samples, { key, language: source, mode: "translate", target, signal: ac.signal, onProgress, onPartial });
        out = r.segments;
        if (r.language) setDetected(languageName(r.language));
      } else {
        setProgress({ pct: 11, stage: "Starting the free speech model…" });
        const r = await freeTranscribe(samples, { language: source, quality: "accurate", task: "translate", signal: ac.signal, onProgress, onPartial: (s) => onPartial(s.map((x) => ({ ...x, translation: x.text }))) });
        out = r.segments.map((x) => ({ ...x, translation: x.text }));
      }
      out = polish(out, source);
      if (!out.length) throw new Error("No speech was found in this file. Is the sound very quiet, or only music?");
      setSegments(out);
      setStage("done");
      toast("Translation ready");
      requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (e) {
      if ((e as Error)?.name === "AbortError") {
        setStage("ready");
        return;
      }
      setError(e instanceof Error ? e.message : "Something went wrong.");
      if (partial.current.length) setSegments(partial.current);
      setStage(partial.current.length ? "done" : "ready");
    }
  };

  /** The video's own sound as MP3 (the part that gets translated). */
  const saveOriginalAudio = async () => {
    if (!file) return;
    setAudioBusy(true);
    try {
      download(await extractAudio(file, "mp3", 192), `${baseName(file.name)}-audio.mp3`);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Couldn't take the audio out of this video");
    } finally {
      setAudioBusy(false);
    }
  };

  const seek = useCallback((t: number) => {
    const el = media.current;
    if (!el) return;
    el.currentTime = t + 0.01;
    el.play().catch(() => {});
  }, []);

  const active = useMemo(() => {
    let a = -1;
    for (let i = 0; i < segments.length; i++) {
      if (segments[i].start <= time + 0.05) a = i;
      else break;
    }
    return a >= 0 && time <= segments[a].end + 1.5 ? a : -1;
  }, [segments, time]);

  const srcLabel = source === "auto" ? detected || "Original" : getLanguage(source).label;

  return (
    <div ref={top} className="scroll-mt-24">
      {stage === "pick" && (
        <div className="panel animate-fade-up p-2.5 sm:p-3">
          <DropZone
            onFile={pick}
            title={videoFirst ? `Drop a${source === "auto" ? "" : ` ${getLanguage(source).label}`} video` : source === "auto" ? "Drop audio or video in any language" : `Drop ${getLanguage(source).label} audio or video`}
            subtitle={videoFirst ? "We take the sound out of your video and translate it: English text for every line, English subtitles and English audio." : "Voice notes, songs, interviews or videos (we take the sound out of a video). You get English text for every line, English subtitles and English audio."}
            formats="MP3 · WAV · M4A · OPUS · OGG · MP4 · MOV · MKV · WebM"
          />
        </div>
      )}

      {stage === "ready" && file && (
        <div className="panel animate-pop p-4 sm:p-6">
          <FileRow file={file} duration={duration} onRemove={reset} />
          {video ? (
            <p className="mt-4 rounded-[20px] bg-[color:var(--accent-soft)] px-4 py-2.5 text-[12.5px] font-semibold text-[color:var(--accent-hover)]">
              Video: only its sound is used. We take the audio out, translate it, and give you English text, subtitles and English audio.
            </p>
          ) : null}
          <div className="mt-6 grid items-end gap-3 md:grid-cols-[1fr_auto_1fr]">
            <div>
              <p className="label mb-2 px-1">From (spoken)</p>
              <Select label="Spoken language" value={source} onChange={setSource} searchable options={SOURCES.map((l) => ({ value: l.id, label: l.label, hint: l.id === "auto" || l.native === l.label ? undefined : l.native }))} />
            </div>
            <span className="mx-auto mb-1 hidden h-10 w-10 items-center justify-center rounded-full bg-[color:var(--accent)] text-white shadow-[var(--shadow-glow)] md:flex">
              <ArrowRight className="h-4 w-4" />
            </span>
            <div>
              <p className="label mb-2 px-1">To</p>
              <Select label="Translate to" value={target} onChange={setTarget} searchable options={TARGETS.map((t) => ({ value: t, label: t, hint: t === "English" ? "text + voice" : "text" }))} />
            </div>
          </div>

          <div className="mt-5">
            <p className="label mb-2 px-1">Engine</p>
            <Segmented<Engine>
              value={realEngine}
              onChange={(v) => {
                if (v === "free" && !freeOk) return toast("The free engine only translates into English");
                setEngine(v);
                if (v === "gemini" && !key) openKeyDialog();
              }}
              options={[
                { value: "gemini", label: <><Sparkles className="h-3.5 w-3.5 text-[color:var(--accent)]" /> Gemini · accurate</> },
                { value: "free", label: <><Zap className="h-3.5 w-3.5" /> Free · on device</> },
              ]}
            />
            <p className="mt-2 px-1 text-[12.5px] text-[color:var(--subtle)]">
              {realEngine === "gemini"
                ? key
                  ? "Shows the original and the translation side by side. Natural, meaning-first English. Uses your own free key."
                  : "Needs your free Google key (1 minute to get)."
                : "Rough English only, no original text. Runs in your browser; first time downloads a 250 MB model. Use Gemini for the best results."}
            </p>
          </div>

          {realEngine === "gemini" && !key ? (
            <button className="mt-4 rounded-full bg-[color:var(--accent-soft)] px-4 py-2 text-[13px] font-bold text-[color:var(--accent-hover)] transition-colors hover:bg-[color:var(--accent-tint)]" onClick={openKeyDialog}>
              Add your free key →
            </button>
          ) : null}

          {error ? <ErrorBox text={error} /> : null}

          <button className="btn btn-primary mt-6 w-full py-4 text-[16px]" onClick={start}>
            <Languages className="h-5 w-5" /> Translate to {target} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {stage === "working" && file && (
        <div className="panel animate-pop p-5 sm:p-7">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center gap-[3px] rounded-full bg-[color:var(--accent-soft)]">
              {[0, 0.15, 0.3, 0.45, 0.2].map((d, i) => (
                <span key={i} className="wave-bar h-6 w-[3px] rounded-full bg-[color:var(--accent)]" style={{ animationDelay: `${d}s` }} />
              ))}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold">{progress.stage || "Working…"}</p>
              <p className="truncate text-[12.5px] text-[color:var(--subtle)]">
                {file.name} · {getLanguage(source).label} → {target}
              </p>
            </div>
            <span className="font-mono text-[22px] font-bold tabular-nums text-[color:var(--accent)]">{Math.round(progress.pct)}%</span>
          </div>
          <div className="progress mt-5">
            <span style={{ width: `${Math.max(3, progress.pct)}%` }} />
          </div>
          <div className="mt-5 max-h-[280px] space-y-1 overflow-y-auto">
            {segments.length ? (
              segments.slice(-30).map((s) => (
                <div key={s.id} className="animate-bubble grid grid-cols-[auto_1fr] items-start gap-x-3 px-1 py-1">
                  <span className="seg-time">{clock(s.start)}</span>
                  <span className="flex min-w-0 flex-col gap-1.5 text-[14.5px] leading-relaxed">
                    {usedEngine === "gemini" ? <span className="bubble bubble-in w-fit !py-2">{s.text}</span> : null}
                    <span className="bubble w-fit self-end rounded-br-[8px] bg-[color:var(--accent-soft)] !py-2 font-medium text-[color:var(--fg)]">{s.translation}</span>
                  </span>
                </div>
              ))
            ) : (
              <div className="space-y-2.5 py-1">
                {[90, 70, 82].map((w, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="shimmer h-6 w-14 rounded-full" />
                    <span className="shimmer h-8 rounded-full" style={{ width: `${w}%` }} />
                  </div>
                ))}
              </div>
            )}
          </div>
          <button className="btn btn-secondary mt-5 h-10 px-4 text-[13px]" onClick={() => abort.current?.abort()}>
            <X className="h-4 w-4" /> Cancel
          </button>
        </div>
      )}

      {stage === "done" && file && (
        <div className="animate-fade-up grid items-start gap-4 lg:grid-cols-[380px_1fr]">
          <div className="space-y-3 lg:sticky lg:top-24">
            <Player url={url} video={video} peaks={peaks} media={media} onTime={setTime} marks={segments.map((s) => s.start)} />
            {target === "English" ? <VoicePanel segments={segments} file={file} duration={duration} video={video} /> : null}
            <div className="box p-4 sm:p-5">
              <FileRow file={file} duration={duration} small />
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="chip chip-soft">{usedEngine === "gemini" ? "Gemini" : "Free engine"}</span>
                <span className="chip">
                  {srcLabel} → {target}
                </span>
              </div>
              {video ? (
                <button className="btn btn-secondary mt-4 h-10 w-full text-[13px]" onClick={saveOriginalAudio} disabled={audioBusy}>
                  {audioBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Original audio from the video (MP3)
                </button>
              ) : null}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button className="btn btn-secondary h-10 text-[13px]" onClick={() => setStage("ready")}>
                  <RefreshCw className="h-4 w-4" /> Redo
                </button>
                <button className="btn btn-secondary h-10 text-[13px]" onClick={reset}>
                  <FileAudio className="h-4 w-4" /> New file
                </button>
              </div>
            </div>
            {error ? <ErrorBox text={error} /> : null}
          </div>
          <TranscriptView segments={segments} onChange={setSegments} active={active} onSeek={seek} fileName={file.name} dual={usedEngine === "gemini" ? { from: srcLabel, to: target } : undefined} />
        </div>
      )}
    </div>
  );
}

function polish(segs: Segment[], source: string): Segment[] {
  return segs
    .map((s) => ({ ...s, text: source === "tamil" ? indicToTamil(cleanCaptionText(s.text)) : cleanCaptionText(s.text), translation: s.translation ? cleanCaptionText(s.translation) : s.translation }))
    .filter((s) => s.text || s.translation);
}

function FileRow({ file, duration, onRemove, small }: { file: File; duration: number; onRemove?: () => void; small?: boolean }) {
  const Icon = isVideoFile(file) ? FileVideo : FileAudio;
  return (
    <div className="flex items-center gap-3">
      <span className={`flex shrink-0 items-center justify-center rounded-full bg-[color:var(--accent-soft)] text-[color:var(--accent)] ${small ? "h-10 w-10" : "h-12 w-12"}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className={`truncate font-semibold ${small ? "text-[14px]" : "text-[15.5px]"}`}>{file.name}</p>
        <p className="text-[12.5px] text-[color:var(--subtle)]">
          {bytes(file.size)}
          {duration ? ` · ${clock(duration)}` : ""}
          {isVideoFile(file) ? " · video" : " · audio"}
        </p>
      </div>
      {onRemove ? (
        <button className="icon-btn" onClick={onRemove} aria-label="Remove file">
          <X className="h-5 w-5" />
        </button>
      ) : null}
    </div>
  );
}

function ErrorBox({ text }: { text: string }) {
  return (
    <div className="animate-pop mt-5 flex gap-3 rounded-[22px] border border-red-200 bg-red-50 p-4 text-[13.5px] text-red-800">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{text}</span>
    </div>
  );
}
