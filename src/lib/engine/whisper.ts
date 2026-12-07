import { RATE } from "./media";
import { spokenLanguage, getLanguage } from "./languages";
import { segId, type Segment } from "./types";
import { hasTamil, toTanglish } from "./indic-text";

export type FreeQuality = "fast" | "accurate";

/** Which Whisper model to download for a language. Small first-time downloads for "fast". */
export function pickModel(language: string, quality: FreeQuality, task: "transcribe" | "translate" = "transcribe"): { id: string; mb: number } {
  const lang = spokenLanguage(language);
  if (task === "translate") return quality === "fast" ? { id: "Xenova/whisper-base", mb: 80 } : { id: "Xenova/whisper-small", mb: 250 };
  if (lang === "english") return quality === "fast" ? { id: "Xenova/whisper-base.en", mb: 80 } : { id: "Xenova/whisper-small.en", mb: 250 };
  if (quality === "fast") return { id: "Xenova/whisper-base", mb: 80 };
  if (lang === "tamil") return { id: "onnx-community/whisper-large-v3-turbo", mb: 560 };
  return { id: "Xenova/whisper-small", mb: 250 };
}

let worker: Worker | null = null;

export type FreeOptions = {
  language: string;
  quality: FreeQuality;
  task?: "transcribe" | "translate";
  signal?: AbortSignal;
  onProgress?: (pct: number, stage: string) => void;
  onPartial?: (segments: Segment[]) => void;
};

function toSegments(lines: { start: number; end: number; text: string }[], language: string): Segment[] {
  const tanglish = language === "tanglish";
  return lines.map((l) => ({ id: segId(), start: l.start, end: l.end, text: tanglish && hasTamil(l.text) ? toTanglish(l.text) : l.text }));
}

export function freeTranscribe(audio: Float32Array, o: FreeOptions): Promise<{ segments: Segment[]; aborted: boolean }> {
  return new Promise((resolve, reject) => {
    if (!worker) worker = new Worker(new URL("./whisper.worker.ts", import.meta.url), { type: "module" });
    const w = worker;
    const task = o.task ?? "transcribe";
    const model = pickModel(o.language, o.quality, task);
    const lang = getLanguage(spokenLanguage(o.language));
    let startedAt = 0;
    const onAbort = () => w.postMessage({ type: "abort" });
    o.signal?.addEventListener("abort", onAbort);
    const finish = () => {
      w.removeEventListener("message", onMsg);
      w.removeEventListener("error", onErr);
      o.signal?.removeEventListener("abort", onAbort);
    };
    const onMsg = (ev: MessageEvent) => {
      const d = ev.data;
      if (d.type === "status") o.onProgress?.(12, d.text);
      else if (d.type === "download")
        o.onProgress?.(12 + Math.round(d.pct * 0.18), d.cached ? `Opening the saved speech model… ${d.pct}%` : `Downloading the free speech model (one time${d.mb ? `, ${d.mb} MB` : ""})… ${d.pct}%`);
      else if (d.type === "partial") {
        if (!startedAt) startedAt = Date.now();
        let eta = "";
        if (d.pct >= 5 && d.pct < 100) {
          const left = Math.round(((Date.now() - startedAt) / 1000 / d.pct) * (100 - d.pct));
          eta = left >= 60 ? ` · about ${Math.ceil(left / 60)} min left` : ` · about ${Math.max(2, left)}s left`;
        }
        o.onProgress?.(30 + Math.round(d.pct * 0.69), `Listening… ${fmt(d.at)} of ${fmt(d.total)}${eta}`);
        o.onPartial?.(toSegments(d.lines, o.language));
      } else if (d.type === "done") {
        finish();
        o.onProgress?.(100, "Done");
        resolve({ segments: toSegments(d.lines, o.language), aborted: d.aborted });
      } else if (d.type === "error") {
        finish();
        reject(new Error(friendly(d.message)));
      }
    };
    const onErr = (e: ErrorEvent) => {
      finish();
      worker?.terminate();
      worker = null;
      reject(new Error(friendly(e.message)));
    };
    w.addEventListener("message", onMsg);
    w.addEventListener("error", onErr);
    const copy = new Float32Array(audio);
    w.postMessage({ type: "run", audio: copy, model: model.id, language: lang.whisper, task }, [copy.buffer]);
  });
}

function friendly(msg = "") {
  if (/memory|allocation|OOM|Aborted\(\)/i.test(msg)) return "This device ran out of memory for the free model. Pick “Fast”, close other tabs, or use the Gemini engine.";
  if (/fetch|network|Failed to load/i.test(msg)) return "Couldn't download the free speech model. Check your internet and try again.";
  return msg || "The free speech model stopped.";
}

const fmt = (s: number) => {
  const t = Math.max(0, Math.round(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

export const secondsOf = (samples: Float32Array) => samples.length / RATE;
