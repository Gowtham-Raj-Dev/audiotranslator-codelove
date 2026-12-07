/// <reference lib="webworker" />
/**
 * "Free" engine: OpenAI Whisper running inside the visitor's browser (transformers.js + ONNX, WebGPU when the
 * device has it). Nothing is uploaded. The model downloads once and is cached by the browser.
 */
import { env, pipeline } from "@huggingface/transformers";
import { cleanCaptionText, indicToTamil } from "./indic-text";

env.allowLocalModels = false;
env.useBrowserCache = true;

type Req =
  | { type: "run"; audio: Float32Array; model: string; language: string; task: "transcribe" | "translate" }
  | { type: "abort" };

/* eslint-disable @typescript-eslint/no-explicit-any */
let cachedId = "";
let cached: any = null;
let aborted = false;
const RATE = 16000;

async function hasWebGpu(): Promise<{ ok: boolean; fp16: boolean }> {
  try {
    const adapter = await (navigator as any).gpu?.requestAdapter?.();
    return adapter ? { ok: true, fp16: Boolean(adapter.features?.has?.("shader-f16")) } : { ok: false, fp16: false };
  } catch {
    return { ok: false, fp16: false };
  }
}

async function cachedAlready(id: string) {
  try {
    const cache = await caches.open("transformers-cache");
    return (await cache.keys()).some((r) => r.url.includes(id) && r.url.includes(".onnx"));
  } catch {
    return false;
  }
}

async function load(id: string): Promise<any> {
  if (cached && cachedId === id) return cached;
  const wasm = (env as any)?.backends?.onnx?.wasm;
  if (wasm) {
    wasm.proxy = false;
    wasm.numThreads = (self as any).crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 4) : 1;
  }
  const wasCached = await cachedAlready(id);
  const files = new Map<string, { loaded: number; total: number }>();
  let top = 0;
  const progress_callback = (p: any) => {
    const key = String(p?.file || "model");
    if (typeof p?.total === "number" && p.total > 0) {
      const prev = files.get(key);
      files.set(key, { loaded: Math.max(prev?.loaded ?? 0, Math.min(p.total, p.loaded ?? 0)), total: Math.max(prev?.total ?? 0, p.total) });
    }
    let l = 0;
    let t = 0;
    for (const f of files.values()) {
      l += f.loaded;
      t += f.total;
    }
    const pct = t > 0 ? Math.round((l / t) * 100) : top;
    top = Math.max(top, Math.min(100, pct));
    self.postMessage({ type: "download", pct: top, cached: wasCached, mb: Math.round(t / 1048576) });
  };
  const gpu = await hasWebGpu();
  const attempt = async (device: "webgpu" | "wasm", dtype: any) => pipeline("automatic-speech-recognition", id, { device, dtype, progress_callback } as any);
  const big = /large|turbo/.test(id);
  let p: any = null;
  if (gpu.ok) {
    try {
      p = await attempt("webgpu", big ? (gpu.fp16 ? "q4f16" : "q4") : gpu.fp16 ? { encoder_model: "fp16", decoder_model_merged: "q4" } : "q8");
    } catch {
      p = null;
    }
  }
  if (!p) p = await attempt("wasm", big ? "q4" : "q8");
  cached = p;
  cachedId = id;
  return p;
}

/** Phrases between pauses (≤ 9 s), so each transcript line matches one breath of speech. */
function phrases(audio: Float32Array): { a: number; b: number }[] {
  const hop = 800; // 50 ms
  const rms: number[] = [];
  for (let p = 0; p < audio.length; p += hop) {
    let s = 0;
    let c = 0;
    for (let j = p; j < Math.min(audio.length, p + hop); j += 4) {
      s += audio[j] * audio[j];
      c++;
    }
    rms.push(Math.sqrt(s / Math.max(1, c)));
  }
  if (!rms.length) return [];
  const sorted = [...rms].sort((x, y) => x - y);
  const floor = sorted[Math.floor(sorted.length * 0.2)] ?? 0.002;
  const median = sorted[Math.floor(sorted.length * 0.5)] ?? 0.008;
  const gate = Math.max(0.003, Math.min(0.03, floor * 1.85 + (median - floor) * 0.25));
  const on = rms.map((r) => r >= gate);
  // fill pauses shorter than 400 ms
  let gap = 0;
  for (let i = 0; i < on.length; i++) {
    if (!on[i]) gap++;
    else {
      if (gap > 0 && gap < 8 && i - gap > 0) for (let g = i - gap; g < i; g++) on[g] = true;
      gap = 0;
    }
  }
  const runs: { f0: number; f1: number }[] = [];
  let start = -1;
  for (let i = 0; i <= on.length; i++) {
    if (i < on.length && on[i]) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      if (i - start >= 6) runs.push({ f0: start, f1: i });
      start = -1;
    }
  }
  const MAX = 180; // 9 s
  const out: { a: number; b: number }[] = [];
  for (const r of runs) {
    let cur = Math.max(0, r.f0 - 2);
    const end = Math.min(rms.length, r.f1 + 2);
    while (end - cur > MAX) {
      let best = cur + MAX;
      let bv = Infinity;
      for (let k = cur + 60; k <= Math.min(end - 10, cur + MAX); k++) {
        if (rms[k] < bv) {
          bv = rms[k];
          best = k;
        }
      }
      out.push({ a: cur * hop, b: best * hop });
      cur = best;
    }
    if ((end - cur) * hop >= RATE * 0.4) out.push({ a: cur * hop, b: Math.min(audio.length, end * hop) });
  }
  return out;
}

const HALLUCINATIONS = ["thanks for watching", "thank you for watching", "subscribe", "amara.org", "subtitles by", "captioned by", "mbc"];
const TAMIL_NEWS = ["நரேந்திரமோடி", "குடியுரிமை திருத்த", "இதுதொடர்பாக பிரதமர்", "வாழ்த்துச் செய்தியில்"];

function hallucinated(text: string) {
  const lower = text.toLowerCase();
  if (TAMIL_NEWS.some((h) => lower.includes(h))) return true;
  const bare = lower.replace(/[^\p{L}\p{N}.]+/gu, " ").trim();
  return HALLUCINATIONS.some((h) => bare.includes(h) && bare.length <= h.length + 6);
}

function collapseLoops(text: string) {
  const w = text.trim().split(/\s+/);
  const out: string[] = [];
  let rep = 0;
  for (let i = 0; i < w.length; i++) {
    if (i > 0 && w[i] === w[i - 1]) {
      if (++rep >= 2) continue;
    } else rep = 0;
    out.push(w[i]);
  }
  return out.join(" ");
}

const SCRIPTS: Record<string, RegExp> = {
  tamil: /[஀-௿]/,
  hindi: /[ऀ-ॿ]/,
  marathi: /[ऀ-ॿ]/,
  kannada: /[ಀ-೿]/,
  telugu: /[ఀ-౿]/,
  malayalam: /[ഀ-ൿ]/,
  bengali: /[ঀ-৿]/,
  urdu: /[؀-ۿ]/,
  arabic: /[؀-ۿ]/,
};

function clean(raw: string, language: string, task: string): string {
  let t = collapseLoops(
    cleanCaptionText(raw)
      .replace(/\s+([ா-்ௗा-्ా-్ಾ-್ാ-്])/g, "$1")
      .replace(/\s+/g, " ")
      .trim(),
  );
  if (!t || hallucinated(t)) return "";
  if (task === "translate") return t;
  if (language === "tamil") t = indicToTamil(t);
  const rx = SCRIPTS[language];
  if (rx) t = t.split(/\s+/).filter((w) => rx.test(w) || /^[a-zA-Z0-9]{2,}[.,!?'"():;-]*$/.test(w) || /^[0-9]+[.,!?]*$/.test(w)).join(" ");
  return t.trim();
}

self.addEventListener("message", async (ev: MessageEvent<Req>) => {
  const m = ev.data;
  if (m.type === "abort") {
    aborted = true;
    return;
  }
  aborted = false;
  try {
    self.postMessage({ type: "status", text: "Loading the speech model…" });
    const asr = await load(m.model);
    const parts = phrases(m.audio);
    const english = m.model.endsWith(".en");
    const lines: { start: number; end: number; text: string }[] = [];
    for (let i = 0; i < parts.length; i++) {
      if (aborted) break;
      const { a, b } = parts[i];
      const slice = m.audio.subarray(a, b);
      const opts: Record<string, unknown> = { return_timestamps: false, condition_on_prev_tokens: false };
      if (!english) {
        if (m.language) opts.language = m.language;
        opts.task = m.task;
      }
      if (!SCRIPTS[m.language]) opts.no_repeat_ngram_size = 3;
      const res = await asr(slice, opts);
      const text = clean(String(res?.text ?? ""), m.language, m.task);
      if (text) lines.push({ start: a / RATE, end: b / RATE, text });
      self.postMessage({ type: "partial", lines, pct: Math.round(((i + 1) / parts.length) * 100), at: b / RATE, total: m.audio.length / RATE });
    }
    self.postMessage({ type: "done", lines, aborted });
  } catch (err: any) {
    self.postMessage({ type: "error", message: err?.message || "The free speech model stopped." });
  }
});
