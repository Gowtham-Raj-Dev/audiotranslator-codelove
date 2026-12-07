/**
 * Reading audio out of any audio or video file, in the browser.
 * - The browser's own decoder is tried first (fast, no download).
 * - FFmpeg.wasm (self-hosted under /ffmpeg/, see scripts/copy-assets.mjs) handles video containers the
 *   browser can't read and makes the MP3 / WAV / M4A files for "Extract audio".
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
type FF = {
  loaded: boolean;
  load(o: { coreURL: string; wasmURL: string }): Promise<boolean>;
  exec(args: string[]): Promise<number>;
  readFile(path: string): Promise<Uint8Array | string>;
  deleteFile(path: string): Promise<boolean>;
  createDir(path: string): Promise<boolean>;
  deleteDir(path: string): Promise<boolean>;
  mount(type: string, opts: { files?: File[]; blobs?: { name: string; data: Blob }[] }, path: string): Promise<boolean>;
  unmount(path: string): Promise<boolean>;
  on(ev: "progress", cb: (e: { progress: number; time: number }) => void): void;
  on(ev: "log", cb: (e: { type: string; message: string }) => void): void;
  off(ev: string, cb: (...a: any[]) => void): void;
  terminate(): void;
};

export const RATE = 16000;

const VIDEO_EXT = /\.(mp4|m4v|mov|mkv|webm|avi|wmv|flv|3gp|mts|m2ts|ts|mpg|mpeg)$/i;
const MEDIA_EXT = /\.(mp3|wav|m4a|aac|ogg|oga|opus|flac|wma|amr|aiff?|caf|mp4|m4v|mov|mkv|webm|avi|wmv|flv|3gp|mts|m2ts|ts|mpg|mpeg)$/i;
export const isVideoFile = (f: File) => f.type.startsWith("video/") || VIDEO_EXT.test(f.name);
export const isMediaFile = (f: File) => f.type.startsWith("audio/") || f.type.startsWith("video/") || MEDIA_EXT.test(f.name);

let instance: FF | null = null;
let loading: Promise<FF> | null = null;

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Couldn't load the media engine. Check your internet and try again."));
    document.head.appendChild(s);
  });
}

export async function getFFmpeg(): Promise<FF> {
  if (instance?.loaded) return instance;
  if (loading) return loading;
  loading = (async () => {
    await loadScript("/ffmpeg/ffmpeg.js");
    const Cls = (window as any).FFmpegWASM?.FFmpeg;
    if (!Cls) throw new Error("The media engine failed to start.");
    const ff: FF = new Cls();
    await ff.load({ coreURL: `${location.origin}/ffmpeg/ffmpeg-core.js`, wasmURL: `${location.origin}/ffmpeg/ffmpeg-core.wasm` });
    instance = ff;
    return ff;
  })();
  try {
    return await loading;
  } finally {
    loading = null;
  }
}

export function stopFFmpeg() {
  try {
    instance?.terminate();
  } catch {}
  instance = null;
  loading = null;
}

let jobId = 0;
const safeName = (n: string) => n.replace(/[^\w.\-]+/g, "_").slice(-80) || "file";

/** Mounts `file` read-only (WORKERFS: big videos are read from disk, not copied), runs FFmpeg, returns the output. */
async function runFFmpeg(file: File, output: string, args: (input: string) => string[], onProgress?: (p: number) => void): Promise<Uint8Array> {
  return runFFmpegMany([file], output, (p) => args(p[0]), onProgress);
}

async function runFFmpegMany(files: File[], output: string, args: (inputs: string[]) => string[], onProgress?: (p: number) => void): Promise<Uint8Array> {
  try {
    return await runOnce(files, output, args, onProgress);
  } catch (e) {
    // the wasm engine sometimes breaks after earlier jobs ("memory access out of bounds"): start a fresh one and try again
    if (!/memory access|RuntimeError|unreachable|Aborted/i.test(String((e as Error)?.message ?? e))) throw e;
    stopFFmpeg();
    return runOnce(files, output, args, onProgress);
  }
}

async function runOnce(files: File[], output: string, args: (inputs: string[]) => string[], onProgress?: (p: number) => void): Promise<Uint8Array> {
  const ff = await getFFmpeg();
  const dir = `/in${++jobId}`;
  await ff.createDir(dir);
  const named = files.map((f, i) => new File([f], `${i}_${safeName(f.name)}`, { type: f.type }));
  await ff.mount("WORKERFS", { files: named }, dir);
  const cb = (e: { progress: number }) => onProgress?.(Math.max(0, Math.min(1, e.progress)));
  const logs: string[] = [];
  const logCb = (e: { message: string }) => {
    logs.push(e.message);
    if (logs.length > 40) logs.shift();
  };
  ff.on("progress", cb);
  ff.on("log", logCb);
  try {
    const code = await ff.exec(["-hide_banner", "-y", ...args(named.map((n) => `${dir}/${n.name}`)), output]);
    if (code !== 0) throw new Error(friendlyError(logs));
    const data = await ff.readFile(output);
    if (typeof data === "string") throw new Error("Unexpected output from the media engine.");
    return data;
  } finally {
    ff.off("progress", cb);
    ff.off("log", logCb);
    await ff.deleteFile(output).catch(() => {});
    await ff.unmount(dir).catch(() => {});
    await ff.deleteDir(dir).catch(() => {});
  }
}

function asError(e: unknown): Error {
  if (e instanceof Error && !/memory access|RuntimeError|unreachable/i.test(`${e.name} ${e.message}`)) return e;
  return new Error("The video couldn't be put together in this browser. Try a shorter clip or an MP4 file, or download the MP3 and add it in your editor.");
}

function friendlyError(logs: string[]) {
  const text = logs.join("\n");
  if (/does not contain any stream|Output file #0 does not contain|matches no streams/i.test(text)) return "This file has no sound track.";
  if (/Invalid data found|could not find codec parameters|moov atom not found/i.test(text)) return "This file looks damaged or isn't a supported format.";
  return "The media engine couldn't read this file.";
}

/** 16-bit PCM WAV bytes → mono float samples. */
function parseWav(bytes: Uint8Array): Float32Array {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let off = 12;
  while (off + 8 <= bytes.length) {
    const id = String.fromCharCode(bytes[off], bytes[off + 1], bytes[off + 2], bytes[off + 3]);
    const size = view.getUint32(off + 4, true);
    if (id === "data") {
      const start = off + 8;
      const count = Math.min(Math.floor(size / 2), Math.floor((bytes.length - start) / 2));
      const out = new Float32Array(count);
      for (let i = 0; i < count; i++) out[i] = view.getInt16(start + i * 2, true) / 32768;
      return out;
    }
    off += 8 + size + (size % 2);
  }
  return new Float32Array(0);
}

/** Mono float samples → 16-bit PCM WAV. */
export function encodeWav(samples: Float32Array, sampleRate = RATE): Blob {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const w = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  w(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  w(8, "WAVE");
  w(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  w(36, "data");
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buf], { type: "audio/wav" });
}

/**
 * Any audio or video file → 16 kHz mono samples, the format both speech engines want.
 * Speech-band clean-up (cut rumble and hiss, lift the voice a little) helps both engines hear words.
 */
export async function decodeSpeech(file: File, onStage?: (s: string, pct?: number) => void): Promise<Float32Array> {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  const tryBrowser = !isVideoFile(file) || (file.size <= 300 * 1024 * 1024 && ext !== "mkv" && ext !== "avi");
  if (tryBrowser && file.size <= 450 * 1024 * 1024 && typeof AudioContext !== "undefined") {
    try {
      onStage?.("Reading the sound…", 4);
      const raw = await file.arrayBuffer();
      const ctx = new AudioContext({ sampleRate: RATE });
      try {
        const decoded = await ctx.decodeAudioData(raw);
        onStage?.("Cleaning up the voice…", 8);
        const off = new OfflineAudioContext(1, Math.ceil(decoded.duration * RATE), RATE);
        const src = off.createBufferSource();
        src.buffer = decoded;
        const hp = off.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 70;
        const lp = off.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.value = 7600;
        src.connect(hp);
        hp.connect(lp);
        lp.connect(off.destination);
        src.start();
        const out = await off.startRendering();
        return new Float32Array(out.getChannelData(0));
      } finally {
        await ctx.close().catch(() => {});
      }
    } catch {
      // fall through to FFmpeg
    }
  }
  onStage?.("Loading the media engine…", 4);
  const wav = await runFFmpeg(
    file,
    "speech.wav",
    (p) => ["-i", p, "-vn", "-map", "0:a:0", "-af", "highpass=f=70,lowpass=f=7600", "-ac", "1", "-ar", String(RATE), "-c:a", "pcm_s16le", "-f", "wav"],
    (x) => onStage?.("Pulling the sound out of the file…", 4 + Math.round(x * 6)),
  );
  const samples = parseWav(wav);
  if (!samples.length) throw new Error("This file has no sound track.");
  return samples;
}

export type AudioFormat = "mp3" | "wav" | "m4a" | "ogg";
export const AUDIO_FORMATS: { id: AudioFormat; label: string; mime: string; note: string }[] = [
  { id: "mp3", label: "MP3", mime: "audio/mpeg", note: "Plays everywhere" },
  { id: "m4a", label: "M4A", mime: "audio/mp4", note: "Small, iPhone friendly" },
  { id: "wav", label: "WAV", mime: "audio/wav", note: "Full quality, big file" },
  { id: "ogg", label: "OGG", mime: "audio/ogg", note: "Small, open format" },
];

/** Pulls the sound out of a video (or converts an audio file) to MP3 / M4A / WAV / OGG. */
export async function extractAudio(file: File, fmt: AudioFormat, kbps: number, onProgress?: (p: number) => void): Promise<Blob> {
  const codec =
    fmt === "mp3" ? ["-c:a", "libmp3lame", "-b:a", `${kbps}k`] : fmt === "m4a" ? ["-c:a", "aac", "-b:a", `${kbps}k`] : fmt === "ogg" ? ["-c:a", "libvorbis", "-b:a", `${kbps}k`] : ["-c:a", "pcm_s16le"];
  const out = await runFFmpeg(file, `audio.${fmt}`, (p) => ["-i", p, "-vn", "-map", "0:a:0", ...codec], onProgress);
  const mime = AUDIO_FORMATS.find((f) => f.id === fmt)?.mime ?? "application/octet-stream";
  return new Blob([out as Uint8Array<ArrayBuffer>], { type: mime });
}

/** WAV → MP3 (for the English voice download). */
export async function wavToMp3(wav: Blob, onProgress?: (p: number) => void): Promise<Blob> {
  const out = await runFFmpeg(new File([wav], "voice.wav", { type: "audio/wav" }), "voice.mp3", (p) => ["-i", p, "-c:a", "libmp3lame", "-b:a", "160k"], onProgress);
  return new Blob([out as Uint8Array<ArrayBuffer>], { type: "audio/mpeg" });
}

/**
 * The same video with the English voice as its sound. The picture is copied untouched.
 * `keepOriginal` leaves the original sound underneath, quietly (music and atmosphere stay).
 */
export async function videoWithVoice(video: File, voiceWav: Blob, keepOriginal: boolean, onProgress?: (p: number) => void): Promise<{ blob: Blob; ext: string }> {
  const ext = (video.name.split(".").pop() || "mp4").toLowerCase() === "webm" ? "webm" : "mp4";
  const audioCodec = ext === "webm" ? ["-c:a", "libopus", "-b:a", "160k"] : ["-c:a", "aac", "-b:a", "192k"];
  const voice = new File([voiceWav], "voice.wav", { type: "audio/wav" });
  const run = (mix: boolean) =>
    runFFmpegMany(
      [video, voice],
      `out.${ext}`,
      ([v, a]) => [
        "-i",
        v,
        "-i",
        a,
        ...(mix ? ["-filter_complex", "[0:a:0]volume=0.14[bg];[1:a:0][bg]amix=inputs=2:duration=longest:normalize=0[mix]", "-map", "0:v:0", "-map", "[mix]"] : ["-map", "0:v:0", "-map", "1:a:0"]),
        "-c:v",
        "copy",
        ...audioCodec,
        ...(ext === "mp4" ? ["-movflags", "+faststart"] : []),
      ],
      onProgress,
    );
  // A fresh engine for the big job: after earlier jobs the wasm memory can be left in a bad state.
  stopFFmpeg();
  let out: Uint8Array;
  try {
    out = await run(keepOriginal);
  } catch (e) {
    stopFFmpeg();
    if (!keepOriginal) throw asError(e);
    try {
      out = await run(false); // the video had no sound of its own
    } catch (e2) {
      stopFFmpeg();
      throw asError(e2);
    }
  }
  return { blob: new Blob([out as Uint8Array<ArrayBuffer>], { type: ext === "webm" ? "video/webm" : "video/mp4" }), ext };
}

/** Loudness bars for the waveform, from the 16 kHz samples. */
export function peaks(samples: Float32Array, bars: number): number[] {
  const out: number[] = [];
  const step = Math.max(1, Math.floor(samples.length / bars));
  let max = 0;
  for (let b = 0; b < bars; b++) {
    let sum = 0;
    let cnt = 0;
    for (let i = b * step; i < Math.min(samples.length, (b + 1) * step); i += 16) {
      sum += samples[i] * samples[i];
      cnt++;
    }
    const v = Math.sqrt(sum / Math.max(1, cnt));
    out.push(v);
    if (v > max) max = v;
  }
  return out.map((v) => (max > 0 ? Math.max(0.04, v / max) : 0.04));
}
