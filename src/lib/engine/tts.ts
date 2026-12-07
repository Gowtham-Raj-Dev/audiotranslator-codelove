import type { Segment } from "./types";

export const VOICES = [
  { id: "af_heart", label: "Heart", hint: "Female · US · warm" },
  { id: "af_bella", label: "Bella", hint: "Female · US · bright" },
  { id: "af_nicole", label: "Nicole", hint: "Female · US · soft" },
  { id: "am_michael", label: "Michael", hint: "Male · US · calm" },
  { id: "am_fenrir", label: "Fenrir", hint: "Male · US · deep" },
  { id: "am_puck", label: "Puck", hint: "Male · US · lively" },
  { id: "bf_emma", label: "Emma", hint: "Female · UK" },
  { id: "bm_george", label: "George", hint: "Male · UK" },
  { id: "bm_fable", label: "Fable", hint: "Male · UK · storyteller" },
] as const;

export type Timing = "natural" | "match";

export type Slot = { target: number; limit: number };

/**
 * How long each line may last in sync mode: the time the speaker took plus a little of the pause after it
 * (target), and never past the next line (limit).
 */
export function slotsFor(segs: Segment[], duration: number): Slot[] {
  return segs.map((s, i) => {
    const next = segs[i + 1]?.start ?? Math.max(duration, s.end + 1.5);
    const gap = Math.max(0, next - s.end);
    const spoken = Math.max(0.4, s.end - s.start);
    const limit = Math.max(spoken, next - s.start - 0.06);
    return { target: Math.min(limit, spoken + Math.min(0.45, gap * 0.6)), limit };
  });
}

let worker: Worker | null = null;

/** Speaks every line's English text, one clip per line (24 kHz mono). With slots, long lines are re-spoken faster to fit. */
export function speakLines(
  lines: string[],
  voice: string,
  speed: number,
  o: { signal?: AbortSignal; onProgress?: (pct: number, stage: string) => void; slots?: Slot[] | null },
): Promise<{ clips: Float32Array[]; rate: number; speeds: number[] }> {
  return new Promise((resolve, reject) => {
    if (!worker) worker = new Worker(new URL("./tts.worker.ts", import.meta.url), { type: "module" });
    const w = worker;
    const clips: Float32Array[] = Array.from({ length: lines.length }, () => new Float32Array(0));
    const speeds: number[] = lines.map(() => speed);
    let rate = 24000;
    let done = 0;
    const onAbort = () => w.postMessage({ type: "abort" });
    o.signal?.addEventListener("abort", onAbort);
    const finish = () => {
      w.removeEventListener("message", onMsg);
      w.removeEventListener("error", onErr);
      o.signal?.removeEventListener("abort", onAbort);
    };
    const onMsg = (ev: MessageEvent) => {
      const d = ev.data;
      if (d.type === "status") o.onProgress?.(2, d.text);
      else if (d.type === "download") o.onProgress?.(Math.round(d.pct * 0.25), `Downloading the English voice (one time${d.mb ? `, ${d.mb} MB` : ""})… ${d.pct}%`);
      else if (d.type === "line") {
        clips[d.i] = d.audio;
        speeds[d.i] = d.speed ?? speed;
        rate = d.rate;
        done++;
        o.onProgress?.(25 + Math.round((done / lines.length) * 75), `Speaking line ${done} of ${lines.length}…`);
      } else if (d.type === "done") {
        finish();
        if (d.aborted) reject(new DOMException("Stopped", "AbortError"));
        else resolve({ clips, rate, speeds });
      } else if (d.type === "error") {
        finish();
        reject(new Error(d.message));
      }
    };
    const onErr = (e: ErrorEvent) => {
      finish();
      worker?.terminate();
      worker = null;
      reject(new Error(e.message || "The English voice stopped."));
    };
    w.addEventListener("message", onMsg);
    w.addEventListener("error", onErr);
    w.postMessage({ type: "speak", lines, voice, speed, slots: o.slots ?? null });
  });
}

/**
 * Lays the spoken clips on one track.
 * - natural: one after another, short pauses (longer where the original had a long pause)
 * - match: each line starts where it was said in the original (fitted to its slot by speakLines), pushed later only if the line before is still talking
 */
export function mixClips(clips: Float32Array[], segs: Segment[], rate: number, timing: Timing, minLength = 0): Float32Array {
  const starts: number[] = [];
  let cursor = timing === "natural" ? 0.25 : 0;
  for (let i = 0; i < clips.length; i++) {
    const len = clips[i].length / rate;
    let at: number;
    if (timing === "match") at = Math.max(segs[i].start, cursor);
    else {
      const gap = i > 0 ? segs[i].start - segs[i - 1].end : 0;
      at = cursor + (i > 0 ? (gap > 1.5 ? 0.7 : 0.3) : 0);
    }
    starts.push(at);
    cursor = at + len + (timing === "match" ? 0.03 : 0);
  }
  const total = Math.max(cursor + 0.4, minLength);
  const out = new Float32Array(Math.ceil(total * rate));
  clips.forEach((c, i) => out.set(c.subarray(0, Math.max(0, Math.min(c.length, out.length - Math.floor(starts[i] * rate)))), Math.floor(starts[i] * rate)));
  return out;
}
