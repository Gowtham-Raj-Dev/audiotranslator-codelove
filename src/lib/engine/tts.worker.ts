/// <reference lib="webworker" />
/**
 * English voice: Kokoro-82M (Apache-2.0) running in the visitor's browser through kokoro-js.
 * The model (~90 MB, q8) downloads once and is cached; nothing is sent anywhere.
 */
import { KokoroTTS } from "kokoro-js";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Req = { type: "speak"; lines: string[]; voice: string; speed: number } | { type: "abort" };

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
        self.postMessage({ type: "line", i, audio: new Float32Array(0), rate: 24000 });
        continue;
      }
      const out: any = await model.generate(text, { voice: m.voice as any, speed: m.speed });
      const audio: Float32Array = out.audio;
      self.postMessage({ type: "line", i, audio, rate: out.sampling_rate ?? 24000 }, [audio.buffer]);
    }
    self.postMessage({ type: "done", aborted });
  } catch (err: any) {
    self.postMessage({ type: "error", message: err?.message || "The English voice stopped." });
  }
});
