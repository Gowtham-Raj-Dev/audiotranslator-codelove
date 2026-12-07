"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Clapperboard, Download, Gauge, Loader2, Mic2, Square, Volume2 } from "lucide-react";
import { Select, Segmented } from "@/components/Select";
import { toast } from "@/components/Toast";
import { VOICES, mixClips, slotsFor, speakLines, type Timing } from "@/lib/engine/tts";
import { encodeWav, videoWithVoice, wavToMp3 } from "@/lib/engine/media";
import { baseName, download } from "@/lib/engine/format";
import type { Segment } from "@/lib/engine/types";

/**
 * The English audio: every translated line spoken in the browser, then laid on one track.
 * "In sync" keeps each line inside the time the speaker took, so the track lines up with the original audio or video.
 */
export function VoicePanel({ segments, file, duration, video }: { segments: Segment[]; file: File; duration: number; video: boolean }) {
  const [voice, setVoice] = useState<string>("af_heart");
  const [speed, setSpeed] = useState("1");
  const [timing, setTiming] = useState<Timing>("match");
  const [keepBg, setKeepBg] = useState(true);
  const [busy, setBusy] = useState<{ pct: number; stage: string } | null>(null);
  const [out, setOut] = useState<{ wav: Blob; url: string; fitted: number } | null>(null);
  const [videoBusy, setVideoBusy] = useState(-1);
  const [mp3Busy, setMp3Busy] = useState(false);
  const abort = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      if (out) URL.revokeObjectURL(out.url);
    },
    [out],
  );

  // the audio no longer matches once the text or a setting changes
  const sig = segments.map((s) => `${s.start}:${s.translation}`).join("\u0001");
  const madeFor = useRef("");
  const stale = out && madeFor.current !== `${sig}|${voice}|${speed}|${timing}`;

  const make = async () => {
    const ac = new AbortController();
    abort.current = ac;
    setOut(null);
    setBusy({ pct: 1, stage: "Starting…" });
    try {
      const lines = segments.map((s) => (s.translation || s.text || "").trim());
      const base = +speed;
      const { clips, rate, speeds } = await speakLines(lines, voice, base, {
        signal: ac.signal,
        slots: timing === "match" ? slotsFor(segments, duration) : null,
        onProgress: (pct, stage) => setBusy({ pct, stage }),
      });
      const track = mixClips(clips, segments, rate, timing, timing === "match" ? duration : 0);
      const wav = encodeWav(track, rate);
      madeFor.current = `${sig}|${voice}|${speed}|${timing}`;
      setOut({ wav, url: URL.createObjectURL(wav), fitted: speeds.filter((s) => s > base + 0.01).length });
      toast("English audio is ready");
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") toast(e instanceof Error ? e.message : "Couldn't make the English audio");
    } finally {
      setBusy(null);
    }
  };

  const saveMp3 = async () => {
    if (!out) return;
    setMp3Busy(true);
    try {
      download(await wavToMp3(out.wav), `${baseName(file.name)}-english.mp3`);
    } catch {
      download(out.wav, `${baseName(file.name)}-english.wav`);
    } finally {
      setMp3Busy(false);
    }
  };

  const saveVideo = async () => {
    if (!out) return;
    setVideoBusy(0);
    try {
      const r = await videoWithVoice(file, out.wav, keepBg, (p) => setVideoBusy(Math.round(p * 100)));
      download(r.blob, `${baseName(file.name)}-english.${r.ext}`);
      toast("Video with English audio downloaded");
    } catch (e) {
      console.error("dub video:", e);
      toast(e instanceof Error ? e.message : "Couldn't make the video");
    } finally {
      setVideoBusy(-1);
    }
  };

  return (
    <div className="box relative overflow-hidden p-4 sm:p-5">
      <div aria-hidden className="pointer-events-none absolute -right-10 -top-14 h-24 w-24 rounded-full bg-[color:var(--accent-soft)]" />
      <div className="relative flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[color:var(--accent)] text-white shadow-[var(--shadow-glow)]">
          <Mic2 className="h-4 w-4" />
        </span>
        <div>
          <p className="font-display text-[16px] font-bold">English audio</p>
          <p className="text-[12px] text-[color:var(--subtle)]">{video ? "The sound of your video, spoken in English" : "Your audio, spoken in English"} · free, on your device</p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <Select label="Voice" value={voice} onChange={setVoice} options={VOICES.map((v) => ({ value: v.id, label: v.label, hint: v.hint }))} />
        <div>
          <p className="label mb-1.5 px-1">Timing</p>
          <Segmented<Timing> value={timing} onChange={setTiming} options={[{ value: "match", label: "In sync" }, { value: "natural", label: "Natural" }]} />
          <p className="mt-1.5 px-1 text-[11.5px] leading-snug text-[color:var(--subtle)]">
            {timing === "match"
              ? "Each English line starts when the original line did and fits in the same time (long lines are spoken a little faster), so the audio stays in sync."
              : "Lines follow one another with short pauses, like a narration. Shorter, but not in time with the original."}
          </p>
        </div>
        <div>
          <p className="label mb-1.5 px-1">Speed</p>
          <Segmented<string> value={speed} onChange={setSpeed} options={["0.9", "1", "1.1", "1.25"].map((s) => ({ value: s, label: `${s}×` }))} />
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
          <Volume2 className="h-4 w-4" /> {out ? (stale ? "Update the English audio" : "Make it again") : "Make English audio"}
        </button>
      )}

      {out && !busy ? (
        <div className="animate-pop mt-4 space-y-2">
          <audio src={out.url} controls className="w-full" />
          {timing === "match" && out.fitted ? (
            <p className="flex items-start gap-1.5 text-[11.5px] leading-snug text-[color:var(--subtle)]">
              <Gauge className="mt-px h-3.5 w-3.5 shrink-0 text-[color:var(--accent)]" />
              {out.fitted} {out.fitted === 1 ? "line was" : "lines were"} spoken a little faster to stay in sync. Shorten a long English line and press Update for a calmer voice.
            </p>
          ) : null}
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <button className="btn btn-primary h-11 text-[13.5px]" onClick={saveMp3} disabled={mp3Busy}>
              {mp3Busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} English audio (MP3)
            </button>
            <button className="btn btn-secondary h-11 px-4 text-[13px]" onClick={() => download(out.wav, `${baseName(file.name)}-english.wav`)}>
              WAV
            </button>
          </div>
          {video ? (
            <details className="group rounded-[22px] border border-[color:var(--border)] bg-[color:var(--bg-alt)] p-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[12.5px] font-semibold">
                <span className="flex items-center gap-2">
                  <Clapperboard className="h-4 w-4 text-[color:var(--muted)]" /> Optional: put it back on the video
                </span>
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-[11.5px] leading-snug text-[color:var(--subtle)]">
                The English audio replaces the speech; the picture is copied untouched. The voice is timed to when the person speaks, but their lip movements don&apos;t change.
              </p>
              <label className="mt-3 flex items-center gap-2.5 text-[12.5px] font-semibold">
                <button type="button" className="switch" data-on={keepBg} onClick={() => setKeepBg((k) => !k)} aria-pressed={keepBg} aria-label="Keep original sound quietly" />
                Keep the original sound quietly
              </label>
              <button className="btn btn-dark mt-3 h-10 w-full text-[13px]" onClick={saveVideo} disabled={videoBusy >= 0}>
                {videoBusy >= 0 ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clapperboard className="h-4 w-4" />}
                {videoBusy >= 0 ? `Making video… ${videoBusy}%` : "Download video with English audio"}
              </button>
            </details>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
