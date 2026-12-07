/// <reference lib="webworker" />
/**
 * English voice: Kokoro-82M (Apache-2.0) running in the visitor's browser through kokoro-js.
 * The model (~90 MB, q8) downloads once and is cached; nothing is sent anywhere.
 *
 * In sync mode every line gets a time slot (how long the speaker took, plus a little of the pause after it).
 * A line that comes out longer is spoken again faster, so the English starts and ends with the speaker.
 */
import { KokoroTTS } from "kokoro-js";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Slot = { target: number; limit: number };
type Req = { type: "speak"; lines: string[]; voice: string; speed: number; slots?: Slot[] | null } | { type: "abort" };

/** Fastest a line may be spoken to fit; beyond this English stops sounding natural. */
const FIT_MAX = 1.55;
const HARD_MAX = 1.8;

let tts: KokoroTTS | null = null;
let aborted = false;

async function load() {
  if (tts) return tts;
  const files = new Map<string, { l: number; t: number }>();
  let top = 0;
  tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
    dtype: "q8",
    device: "wasm",
    progress_callback: (p: any) => {
      if (typeof p?.total === "number" && p.total > 0) files.set(String(p.file), { l: p.loaded ?? 0, t: p.total });
      let l = 0;
      let t = 0;
      for (const f of files.values()) {
        l += f.l;
        t += f.t;
      }
      if (t > 0) top = Math.max(top, Math.round((l / t) * 100));
      self.postMessage({ type: "download", pct: top, mb: Math.round(t / 1048576) });
    },
  });
  return tts;
}

/** Cuts the silence the model leaves before and after a line, keeping a short natural edge. */
function trim(a: Float32Array, rate: number): Float32Array {
  const th = 0.012;
  let s = 0;
  let e = a.length - 1;
  while (s < a.length && Math.abs(a[s]) < th) s++;
  while (e > s && Math.abs(a[e]) < th) e--;
  if (s >= e) return new Float32Array(0);
  const pad = Math.round(rate * 0.03);
  return a.slice(Math.max(0, s - pad), Math.min(a.length, e + pad));
}

async function say(model: KokoroTTS, text: string, voice: string, speed: number) {
  const out: any = await model.generate(text, { voice: voice as any, speed });
  const rate: number = out.sampling_rate ?? 24000;
  return { audio: trim(out.audio as Float32Array, rate), rate };
}

self.addEventListener("message", async (ev: MessageEvent<Req>) => {
  const m = ev.data;
  if (m.type === "abort") {
    aborted = true;
    return;
  }
  aborted = false;
  try {
    self.postMessage({ type: "status", text: "Loading the English voice…" });
    const model = await load();
    for (let i = 0; i < m.lines.length; i++) {
      if (aborted) break;
      const text = m.lines[i].trim();
      if (!text) {
        self.postMessage({ type: "line", i, audio: new Float32Array(0), rate: 24000, speed: m.speed });
        continue;
      }
      let speed = m.speed;
      let { audio, rate } = await say(model, text, m.voice, speed);
      const slot = m.slots?.[i];
      if (slot && slot.target > 0.3) {
        // two tries: first to the comfortable length, then (only if it still runs into the next line) to the hard limit
        for (const [goal, cap] of [
          [slot.target, Math.max(FIT_MAX, m.speed)],
          [slot.limit, Math.max(HARD_MAX, m.speed)],
        ] as const) {
          const len = audio.length / rate;
          if (aborted || len <= goal || speed >= cap) continue;
          speed = Math.min(cap, speed * (len / goal) * 1.04);
          ({ audio, rate } = await say(model, text, m.voice, speed));
        }
      }
      self.postMessage({ type: "line", i, audio, rate, speed }, [audio.buffer]);
    }
    self.postMessage({ type: "done", aborted });
  } catch (err: any) {
    self.postMessage({ type: "error", message: err?.message || "The English voice stopped." });
  }
});
