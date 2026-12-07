/**
 * "Best" engine: Google Gemini, called straight from the visitor's browser with the visitor's OWN free API key.
 * The key lives only in this browser (localStorage); the audio goes from the browser to Google, never to us.
 */
import { RATE, encodeWav } from "./media";
import { getLanguage } from "./languages";
import { segId, type Segment } from "./types";

const KEY_STORE = "cl_gemini_key";
const MODEL_STORE = "cl_gemini_models";
const API = "https://generativelanguage.googleapis.com/v1beta";

export function getKey(): string {
  try {
    return localStorage.getItem(KEY_STORE) ?? "";
  } catch {
    return "";
  }
}
export function setKey(key: string) {
  try {
    if (key) localStorage.setItem(KEY_STORE, key.trim());
    else {
      localStorage.removeItem(KEY_STORE);
      localStorage.removeItem(MODEL_STORE);
    }
    window.dispatchEvent(new Event("cl-key"));
  } catch {}
}
export const maskKey = (k: string) => (k.length > 10 ? `${k.slice(0, 6)}…${k.slice(-4)}` : "••••");

const FALLBACK_MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"];

/** "gemini-3.5-flash-lite" → [3.5, lite?, preview?] for sorting newest, full-size and stable first. */
function rank(name: string): number {
  const v = /gemini-(\d+(?:\.\d+)?)/.exec(name);
  const version = v ? parseFloat(v[1]) : 0;
  const lite = /lite/.test(name) ? 1 : 0;
  const preview = /preview|exp/.test(name) ? 1 : 0;
  return version * 100 - preview * 30 - lite * 10;
}

/**
 * Checks the key with Google and returns the Flash models it can use, best first. Flash models are fast,
 * cheap and in the free tier; Pro is skipped on purpose (tiny free limits).
 */
export async function checkKey(key: string): Promise<string[]> {
  const res = await fetch(`${API}/models?pageSize=200&key=${encodeURIComponent(key.trim())}`);
  if (!res.ok) {
    const msg = await errorText(res);
    if (res.status === 400 || res.status === 403) throw new Error("Google says this key isn't valid. Copy it again from Google AI Studio.");
    throw new Error(msg);
  }
  const data = (await res.json()) as { models?: { name: string; supportedGenerationMethods?: string[] }[] };
  const names = (data.models ?? [])
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => m.name.replace(/^models\//, ""))
    .filter((n) => /^gemini-\d/.test(n) && /flash/.test(n) && !/image|tts|live|audio|embed|thinking|robotics|computer|native|8b/.test(n))
    // dated snapshots like -001 / -09-2025 duplicate the plain name
    .filter((n) => !/-\d{3}$|-\d{2}-\d{4}$/.test(n))
    .sort((a, b) => rank(b) - rank(a));
  const models = names.length ? names.slice(0, 6) : FALLBACK_MODELS;
  try {
    localStorage.setItem(MODEL_STORE, JSON.stringify(models));
  } catch {}
  return models;
}

function savedModels(): string[] {
  try {
    const m = JSON.parse(localStorage.getItem(MODEL_STORE) ?? "[]");
    if (Array.isArray(m) && m.length) return m;
  } catch {}
  return FALLBACK_MODELS;
}

async function errorText(res: Response): Promise<string> {
  const body = await res.text().catch(() => "");
  try {
    const j = JSON.parse(body);
    if (j?.error?.message) return String(j.error.message);
  } catch {}
  return body.slice(0, 200) || res.statusText || `HTTP ${res.status}`;
}

/** Cuts the audio into pieces of about `target` seconds, each cut placed in the quietest moment nearby. */
function cutPoints(audio: Float32Array, target = 60, search = 8): number[] {
  const cuts = [0];
  const hop = RATE / 20; // 50 ms
  let pos = 0;
  while (audio.length - pos > (target + search) * RATE) {
    const from = pos + (target - search) * RATE;
    const to = Math.min(audio.length, pos + (target + search) * RATE);
    let best = pos + target * RATE;
    let bestE = Infinity;
    for (let i = from; i + hop <= to; i += hop) {
      let e = 0;
      for (let j = i; j < i + hop; j += 4) e += audio[j] * audio[j];
      if (e < bestE) {
        bestE = e;
        best = i + hop / 2;
      }
    }
    pos = Math.floor(best);
    cuts.push(pos);
  }
  cuts.push(audio.length);
  return cuts;
}

function toBase64(blob: Blob): Promise<string> {
  return blob.arrayBuffer().then((ab) => {
    const bytes = new Uint8Array(ab);
    const parts: string[] = [];
    for (let i = 0; i < bytes.length; i += 0x8000) parts.push(String.fromCharCode(...bytes.subarray(i, i + 0x8000)));
    return btoa(parts.join(""));
  });
}

export type GeminiOptions = {
  key: string;
  /** Language id from LANGUAGES ("auto", "tamil", "tanglish", …). */
  language: string;
  mode: "transcribe" | "translate";
  /** Translation target, e.g. "English". */
  target?: string;
  speakers?: boolean;
  signal?: AbortSignal;
  onProgress?: (pct: number, stage: string) => void;
  onPartial?: (segments: Segment[]) => void;
};

function buildPrompt(o: GeminiOptions, dur: number): string {
  const lang = getLanguage(o.language);
  const rules: string[] = [`This is a ${dur.toFixed(1)} second audio clip.`];
  if (o.mode === "translate") {
    const target = o.target || "English";
    rules.push(
      lang.id === "auto" ? "First work out which language is spoken." : `The speech is in ${lang.label}.`,
      `For every line give "text": exactly what was said, in the language spoken and in its own script (Tamil in Tamil script). Keep English words that the speaker used as English.`,
      `Also give "translation": that line translated into natural, fluent ${target}, the way a native ${target} speaker would say it. Keep the meaning, tone and names; don't add or drop ideas. Translate slang and idioms to their real meaning, not word for word.`,
    );
  } else if (lang.id === "tanglish") {
    rules.push(
      "The speech is Tamil (it may mix in English words).",
      'Write every line in TANGLISH: Tamil words in plain English letters, the way people type on WhatsApp ("naan unna paakka varen", "enna panra", "romba nalla irukku"). Never use Tamil script. English words keep their normal English spelling.',
    );
  } else if (lang.id === "auto") {
    rules.push(
      "Work out which language is spoken. Write each line in the language spoken, in its own script: Tamil in Tamil script, Hindi in Devanagari, English in English, and so on.",
      "When a speaker mixes English words into another language, keep those English words in English letters.",
    );
  } else {
    rules.push(
      `The speech is in ${lang.label}. Write it in ${lang.label} script${lang.id === "english" ? "" : ` (${lang.native})`}.`,
      lang.id === "english" ? "Use correct spelling and punctuation." : "When the speaker uses English words, keep them in English letters.",
    );
  }
  rules.push(
    "Write exactly what is said, word for word. Don't summarize, don't skip repeated words that carry meaning, don't invent words. Use correct spelling and add normal punctuation.",
    "Split into short lines: one sentence or natural phrase per line, usually 2 to 8 seconds. Start a new line whenever the speaker changes.",
    `For every line give "start" and "end" in seconds from the start of THIS clip (0 to ${dur.toFixed(1)}), matched closely to when the words are spoken.`,
    "Write nothing for silence, music or noise. If a word is impossible to hear, write [unclear].",
  );
  if (o.speakers) rules.push('Give "speaker" for every line: "Speaker 1", "Speaker 2" and so on, in the order people first speak, the same label for the same voice.');
  rules.push('Also give "language": the main language spoken, as an English name.');
  return rules.join("\n");
}

function schema(o: GeminiOptions) {
  const line: Record<string, unknown> = {
    type: "OBJECT",
    properties: {
      start: { type: "NUMBER" },
      end: { type: "NUMBER" },
      text: { type: "STRING" },
      ...(o.speakers ? { speaker: { type: "STRING" } } : {}),
      ...(o.mode === "translate" ? { translation: { type: "STRING" } } : {}),
    },
    required: ["start", "end", "text", ...(o.mode === "translate" ? ["translation"] : [])],
  };
  return { type: "OBJECT", properties: { language: { type: "STRING" }, lines: { type: "ARRAY", items: line } }, required: ["lines"] };
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Stopped", "AbortError"));
    });
  });

type Piece = { language?: string; lines?: { start?: number; end?: number; text?: string; speaker?: string; translation?: string }[] };

/** One clip → lines. Tries the best model first; on rate/quota limits waits or moves to the next model. */
async function runPiece(o: GeminiOptions, b64: string, dur: number, models: string[], onWait: (s: string) => void): Promise<Piece> {
  const prompt = buildPrompt(o, dur);
  let lastErr = "";
  for (let mi = 0; mi < models.length; mi++) {
    const model = models[mi];
    let thinking = true;
    for (let attempt = 0; attempt < 4; attempt++) {
      const generationConfig: Record<string, unknown> = {
        temperature: 0.1,
        maxOutputTokens: 16384,
        responseMimeType: "application/json",
        responseSchema: schema(o),
      };
      if (thinking) {
        if (/gemini-2\.5/.test(model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };
        else if (/gemini-[3-9]/.test(model)) generationConfig.thinkingConfig = { thinkingLevel: "low" };
      }
      const res = await fetch(`${API}/models/${model}:generateContent?key=${encodeURIComponent(o.key)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: o.signal,
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }, { inlineData: { mimeType: "audio/wav", data: b64 } }] }],
          generationConfig,
        }),
      });
      if (res.ok) {
        const payload = await res.json();
        const parts: { text?: string; thought?: boolean }[] = payload?.candidates?.[0]?.content?.parts ?? [];
        const raw = parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("") || "{}";
        try {
          return JSON.parse(raw.replace(/^```json\s*/i, "").replace(/```\s*$/, ""));
        } catch {
          lastErr = "Gemini sent back an unreadable answer.";
          continue;
        }
      }
      const msg = await errorText(res);
      lastErr = msg;
      if (res.status === 400 && thinking && /thinking/i.test(msg)) {
        thinking = false;
        continue;
      }
      if (res.status === 400 && /api key/i.test(msg)) throw new Error("Google says this API key isn't valid. Open Settings and paste it again.");
      if (res.status === 404) break; // model not available for this key: next model
      if (res.status === 429) {
        // Daily quota → next model at once. Per-minute limit → wait as long as Google asks, then retry.
        if (/per.?day|daily|PerDay/i.test(msg) && mi < models.length - 1) break;
        const wait = /retry in ([\d.]+)s/i.exec(msg) || /"retryDelay":\s*"(\d+)s"/.exec(msg);
        const sec = Math.min(65, Math.max(5, wait ? Math.ceil(parseFloat(wait[1])) : 15 * (attempt + 1)));
        onWait(`Free limit reached for a moment. Waiting ${sec}s…`);
        await sleep(sec * 1000, o.signal);
        continue;
      }
      if (res.status >= 500) {
        await sleep(2500 * (attempt + 1), o.signal);
        continue;
      }
      throw new Error(`Gemini: ${msg}`);
    }
  }
  if (/quota|limit|429/i.test(lastErr)) throw new Error("Your free Gemini limit for today is used up. Try again tomorrow, or switch to the Free engine.");
  throw new Error(lastErr ? `Gemini: ${lastErr}` : "Gemini didn't answer. Try again.");
}

/** 16 kHz mono samples → transcript lines (and translations), with the time of each line. */
export async function geminiTranscribe(audio: Float32Array, o: GeminiOptions): Promise<{ segments: Segment[]; language?: string }> {
  const models = savedModels();
  const cuts = cutPoints(audio);
  const pieces = cuts.length - 1;
  const results: Segment[][] = Array.from({ length: pieces }, () => []);
  const langs: string[] = [];
  let done = 0;
  let next = 0;
  const report = (stage?: string) =>
    o.onProgress?.(12 + Math.round((done / pieces) * 86), stage ?? (pieces > 1 ? `Gemini is listening… part ${Math.min(done + 1, pieces)} of ${pieces}` : "Gemini is listening…"));
  report();

  const worker = async () => {
    while (next < pieces) {
      const i = next++;
      if (o.signal?.aborted) throw new DOMException("Stopped", "AbortError");
      const a = cuts[i];
      const b = cuts[i + 1];
      const slice = audio.subarray(a, b);
      const offset = a / RATE;
      const dur = slice.length / RATE;
      const b64 = await toBase64(encodeWav(slice));
      const piece = await runPiece(o, b64, dur, models, (s) => report(s));
      if (piece.language) langs.push(piece.language);
      results[i] = (piece.lines ?? [])
        .filter((l) => (l.text ?? "").trim())
        .map((l) => {
          const s0 = Math.max(0, Math.min(dur - 0.1, Number(l.start) || 0));
          const s1 = Math.min(dur, Math.max(s0 + 0.3, Number(l.end) || s0 + 2));
          return {
            id: segId(),
            start: offset + s0,
            end: offset + s1,
            text: (l.text ?? "").normalize("NFC").replace(/\s+/g, " ").trim(),
            speaker: o.speakers && l.speaker ? String(l.speaker).trim() : undefined,
            translation: o.mode === "translate" ? (l.translation ?? "").replace(/\s+/g, " ").trim() : undefined,
          };
        });
      done++;
      report();
      o.onPartial?.(results.flat());
    }
  };
  // 3 parts at a time keeps long files quick and stays inside the free per-minute limits.
  await Promise.all(Array.from({ length: Math.min(3, pieces) }, worker));
  o.onProgress?.(100, "Done");
  const segments = results.flat().sort((x, y) => x.start - y.start);
  // A line can't run into the next one
  for (let i = 0; i < segments.length - 1; i++) if (segments[i].end > segments[i + 1].start) segments[i].end = Math.max(segments[i].start + 0.2, segments[i + 1].start);
  return { segments, language: mostCommon(langs) };
}

function mostCommon(a: string[]): string | undefined {
  const c = new Map<string, number>();
  for (const x of a) c.set(x, (c.get(x) ?? 0) + 1);
  return [...c.entries()].sort((p, q) => q[1] - p[1])[0]?.[0];
}
