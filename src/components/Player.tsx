"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Pause, Play, RotateCcw, RotateCw } from "lucide-react";
import { clock } from "@/lib/engine/format";

type Props = {
  url: string;
  video: boolean;
  peaks: number[] | null;
  media: RefObject<HTMLMediaElement | null>;
  onTime: (t: number) => void;
  /** Start times of the lines, drawn as small ticks under the waveform. */
  marks?: number[];
};

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export function Player({ url, video, peaks, media, onTime, marks = [] }: Props) {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [speed, setSpeed] = useState(1);
  const raf = useRef(0);

  useEffect(() => {
    const el = media.current;
    if (!el) return;
    const tick = () => {
      setTime(el.currentTime);
      onTime(el.currentTime);
      if (!el.paused) raf.current = requestAnimationFrame(tick);
    };
    const onPlay = () => {
      setPlaying(true);
      raf.current = requestAnimationFrame(tick);
    };
    const onPause = () => {
      setPlaying(false);
      cancelAnimationFrame(raf.current);
      tick();
    };
    const onMeta = () => setDur(Number.isFinite(el.duration) ? el.duration : 0);
    const onSeek = () => tick();
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onPause);
    el.addEventListener("loadedmetadata", onMeta);
    el.addEventListener("durationchange", onMeta);
    el.addEventListener("seeked", onSeek);
    return () => {
      cancelAnimationFrame(raf.current);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onPause);
      el.removeEventListener("loadedmetadata", onMeta);
      el.removeEventListener("durationchange", onMeta);
      el.removeEventListener("seeked", onSeek);
    };
  }, [media, onTime, url]);

  const toggle = () => {
    const el = media.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };
  const jump = (d: number) => {
    const el = media.current;
    if (el) el.currentTime = Math.max(0, Math.min(dur || el.duration || 0, el.currentTime + d));
  };
  const seekTo = (frac: number) => {
    const el = media.current;
    if (el && dur) el.currentTime = frac * dur;
  };
  const pct = dur ? (time / dur) * 100 : 0;

  return (
    <div className="overflow-hidden rounded-[20px] border border-[color:var(--border)] bg-white">
      {video ? (
        <video ref={media as RefObject<HTMLVideoElement>} src={url} playsInline preload="metadata" className="aspect-video w-full bg-black object-contain" onClick={toggle} />
      ) : (
        <audio ref={media as RefObject<HTMLAudioElement>} src={url} preload="metadata" className="hidden" />
      )}

      <div className="p-4">
        {/* waveform: grey bars, with the played part painted in the accent colour */}
        <div
          className="group relative h-16 cursor-pointer select-none"
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(dur)}
          aria-valuenow={Math.round(time)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") jump(5);
            if (e.key === "ArrowLeft") jump(-5);
          }}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            seekTo((e.clientX - r.left) / r.width);
          }}
        >
          <Bars peaks={peaks} className="text-[color:var(--border-strong)]" />
          <div className="absolute inset-0 overflow-hidden transition-[clip-path] duration-75" style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}>
            <Bars peaks={peaks} className="text-[color:var(--accent)]" />
          </div>
          <div className="absolute bottom-0 top-0 w-[2px] rounded bg-[color:var(--fg)] opacity-80" style={{ left: `${pct}%` }} />
          {dur
            ? marks.map((m, i) => <span key={i} className="absolute -bottom-2 h-1 w-[2px] rounded bg-[color:var(--accent-line)]" style={{ left: `${(m / dur) * 100}%` }} />)
            : null}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button className="icon-btn" onClick={() => jump(-5)} aria-label="Back 5 seconds">
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              onClick={toggle}
              aria-label={playing ? "Pause" : "Play"}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[color:var(--accent)] text-white shadow-[0_10px_24px_-10px_var(--accent)] transition-transform hover:scale-105 active:scale-95"
            >
              {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
            </button>
            <button className="icon-btn" onClick={() => jump(5)} aria-label="Forward 5 seconds">
              <RotateCw className="h-4 w-4" />
            </button>
          </div>
          <span className="font-mono text-[12.5px] text-[color:var(--muted)]">
            {clock(time)} / {clock(dur)}
          </span>
          <button
            className="btn btn-secondary h-8 min-w-[52px] px-2.5 font-mono text-[12px]"
            onClick={() => {
              const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
              setSpeed(next);
              if (media.current) media.current.playbackRate = next;
            }}
            aria-label="Playback speed"
          >
            {speed}×
          </button>
        </div>
      </div>
    </div>
  );
}

function Bars({ peaks, className }: { peaks: number[] | null; className: string }) {
  const list = peaks ?? Array.from({ length: 90 }, (_, i) => 0.15 + 0.1 * Math.sin(i / 3));
  return (
    <div className={`absolute inset-0 flex items-center gap-[2px] ${className}`}>
      {list.map((p, i) => (
        <span key={i} className="flex-1 rounded-full bg-current" style={{ height: `${Math.max(6, p * 100)}%` }} />
      ))}
    </div>
  );
}
