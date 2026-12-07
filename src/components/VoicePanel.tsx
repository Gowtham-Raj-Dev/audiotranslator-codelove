"use client";

import { useEffect, useRef, useState } from "react";
import { Clapperboard, Download, Loader2, Mic2, Square, Volume2 } from "lucide-react";
import { Select, Segmented } from "@/components/Select";
import { toast } from "@/components/Toast";
import { VOICES, mixClips, speakLines, type Timing } from "@/lib/engine/tts";
import { encodeWav, videoWithVoice, wavToMp3 } from "@/lib/engine/media";
import { baseName, download } from "@/lib/engine/format";
import type { Segment } from "@/lib/engine/types";

/** English voice for the translation: made in the browser, line by line, then laid on one track. */
export function VoicePanel({ segments, file, duration, video }: { segments: Segment[]; file: File; duration: number; video: boolean }) {
  const [voice, setVoice] = useState<string>("af_heart");
  const [speed, setSpeed] = useState("1");
  const [timing, setTiming] = useState<Timing>(video ? "match" : "natural");
  const [keepBg, setKeepBg] = useState(true);
  const [busy, setBusy] = useState<{ pct: number; stage: string } | null>(null);
  const [out, setOut] = useState<{ wav: Blob; url: string } | null>(null);
  const [videoBusy, setVideoBusy] = useState(-1);
  const abort = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      if (out) URL.revokeObjectURL(out.url);
    },
    [out],
  );

  // the voice no longer matches once the text changes
  const sig = segments.map((s) => s.translation).join("\u0001");
  const madeFor = useRef("");
  const stale = out && madeFor.current !== `${sig}|${voice}|${speed}|${timing}`;

  const make = async () => {
    const ac = new AbortController();
    abort.current = ac;
    setOut(null);
    setBusy({ pct: 1, stage: "Starting…" });
    try {
      const lines = segments.map((s) => (s.translation || s.text || "").trim());
      const { clips, rate } = await speakLines(lines, voice, +speed, { signal: ac.signal, onProgress: (pct, stage) => setBusy({ pct, stage }) });
      const track = mixClips(clips, segments, rate, timing, timing === "match" ? duration : 0);
      const wav = encodeWav(track, rate);
      madeFor.current = `${sig}|${voice}|${speed}|${timing}`;
      setOut({ wav, url: URL.createObjectURL(wav) });
      toast("English voice is ready");
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") toast(e instanceof Error ? e.message : "Couldn't make the voice");
    } finally {
      setBusy(null);
    }
  };

  const saveMp3 = async () => {
    if (!out) return;
    try {
      toast("Making MP3…");
      download(await wavToMp3(out.wav), `${baseName(file.name)}-english.mp3`);
    } catch {
      download(out.wav, `${baseName(file.name)}-english.wav`);
    }
  };

  const saveVideo = async () => {
    if (!out) return;
    setVideoBusy(0);
    try {
      const r = await videoWithVoice(file, out.wav, keepBg, (p) => setVideoBusy(Math.round(p * 100)));
      download(r.blob, `${baseName(file.name)}-english.${r.ext}`);
      toast("Video with English voice downloaded");
    } catch (e) {
      console.error("dub video:", e);
      toast(e instanceof Error ? e.message : "Couldn't make the video");
    } finally {
      setVideoBusy(-1);
    }
  };

  return (
    <div className="rounded-[20px] border border-[color:var(--border)] bg-white p-4">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[color:var(--accent-soft)] text-[color:var(--accent)]">
          <Mic2 className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[14.5px] font-bold">English voice</p>
          <p className="text-[12px] text-[color:var(--subtle)]">Made on your device, free</p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <Select label="Voice" value={voice} onChange={setVoice} options={VOICES.map((v) => ({ value: v.id, label: v.label, hint: v.hint }))} />
        <div>
          <p className="label mb-1.5">Speed</p>
          <Segmented<string> value={speed} onChange={setSpeed} options={["0.9", "1", "1.1", "1.25"].map((s) => ({ value: s, label: `${s}×` }))} />
        </div>
        <div>
          <p className="label mb-1.5">Timing</p>
          <Segmented<Timing> value={timing} onChange={setTiming} options={[{ value: "natural", label: "Natural" }, { value: "match", label: "Match original" }]} />
          <p className="mt-1.5 text-[11.5px] leading-snug text-[color:var(--subtle)]">
            {timing === "match" ? "Each line starts when it was said, for dubbing a video." : "Lines follow one another with short pauses, like a narration."}
          </p>
        </div>
      </div>

      {busy ? (
        <div className="mt-4">
          <div className="flex items-center justify-between gap-2 text-[12.5px] font-semibold">
            <span className="flex min-w-0 items-center gap-2">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[color:var(--accent)]" />
              <span className="truncate">{busy.stage}</span>
            </span>
            <span className="font-mono text-[color:var(--accent)]">{busy.pct}%</span>
          </div>
          <div className="progress mt-2">
            <span style={{ width: `${Math.max(3, busy.pct)}%` }} />
          </div>
          <button className="btn btn-ghost mt-2 h-8 px-2 text-[12.5px]" onClick={() => abort.current?.abort()}>
            <Square className="h-3 w-3" /> Stop
          </button>
        </div>
      ) : (
        <button className={`btn mt-4 h-11 w-full text-[14px] ${out && !stale ? "btn-secondary" : "btn-primary"}`} onClick={make}>
          <Volume2 className="h-4 w-4" /> {out ? (stale ? "Update the English voice" : "Make it again") : "Make English voice"}
        </button>
      )}

      {out && !busy ? (
        <div className="animate-pop mt-4 space-y-2">
          <audio src={out.url} controls className="w-full" />
          <div className="grid grid-cols-2 gap-2">
            <button className="btn btn-primary h-10 text-[13px]" onClick={saveMp3}>
              <Download className="h-4 w-4" /> MP3
            </button>
            <button className="btn btn-secondary h-10 text-[13px]" onClick={() => download(out.wav, `${baseName(file.name)}-english.wav`)}>
              <Download className="h-4 w-4" /> WAV
            </button>
          </div>
          {video ? (
            <div className="rounded-2xl bg-[color:var(--bg-alt)] p-3">
              <label className="flex items-center gap-2.5 text-[12.5px] font-semibold">
                <button type="button" className="switch" data-on={keepBg} onClick={() => setKeepBg((k) => !k)} aria-pressed={keepBg} aria-label="Keep original sound quietly" />
                Keep the original sound quietly
              </label>
              <button className="btn btn-dark mt-3 h-10 w-full text-[13px]" onClick={saveVideo} disabled={videoBusy >= 0}>
                {videoBusy >= 0 ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clapperboard className="h-4 w-4" />}
                {videoBusy >= 0 ? `Making video… ${videoBusy}%` : "Download video in English"}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
