"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square, UploadCloud } from "lucide-react";
import { isMediaFile } from "@/lib/engine/media";
import { clock } from "@/lib/engine/format";

type Props = {
  onFile: (f: File) => void;
  accept?: string;
  title: string;
  subtitle: string;
  formats: string;
  record?: boolean;
};

/** Big drop area with a file button and an optional "record from mic" button. */
export function DropZone({ onFile, accept = "audio/*,video/*,.opus,.ogg,.amr,.mkv", title, subtitle, formats, record = true }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [err, setErr] = useState("");

  const take = (f?: File) => {
    if (!f) return;
    if (!isMediaFile(f)) return setErr("That doesn't look like an audio or video file.");
    setErr("");
    onFile(f);
  };

  return (
    <div
      className="dropzone flex min-h-[280px] flex-col items-center justify-center px-5 py-10 text-center sm:min-h-[330px]"
      data-drag={drag}
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        take(e.dataTransfer.files[0]);
      }}
    >
      <div className="dropzone-dash" />
      {/* a little conversation in the corners */}
      <div aria-hidden className="pointer-events-none absolute left-8 top-10 hidden md:block">
        <span className="bubble bubble-in animate-float block !text-[13px] shadow-[var(--shadow-sm)]">வணக்கம்!</span>
      </div>
      <div aria-hidden className="pointer-events-none absolute bottom-12 right-8 hidden md:block">
        <span className="bubble bubble-out animate-float block !text-[13px]" style={{ animationDelay: "1s" }}>
          Hello!
        </span>
      </div>
      <div className="relative flex flex-col items-center">
        <span className="animate-float relative flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[color:var(--accent)] text-white shadow-[0_18px_40px_-14px_var(--accent)] ring-8 ring-[color:var(--accent-soft)]">
          <UploadCloud className="h-7 w-7" />
        </span>
        <h2 className="mt-6 text-[23px] font-bold sm:text-[28px]">{title}</h2>
        <p className="mt-2 max-w-md text-[14px] leading-relaxed text-[color:var(--muted)]">{subtitle}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button type="button" className="btn btn-primary h-12 px-6 text-[15px]" onClick={() => input.current?.click()}>
            <UploadCloud className="h-4 w-4" /> Choose a file
          </button>
          {record ? <RecordButton onFile={take} /> : null}
        </div>
        <p className="mt-5 text-[12px] text-[color:var(--subtle)]">{formats}</p>
        {err ? <p className="animate-fade-in mt-2 text-[13px] font-medium text-red-600">{err}</p> : null}
      </div>
      <input
        ref={input}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function RecordButton({ onFile }: { onFile: (f: File) => void }) {
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState("");
  const chunks = useRef<Blob[]>([]);

  useEffect(() => {
    if (!rec) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [rec]);

  const start = async () => {
    setErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"].find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
      const r = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      chunks.current = [];
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const mime = r.mimeType || "audio/webm";
        const ext = mime.includes("mp4") ? "m4a" : "webm";
        const stampName = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
        onFile(new File(chunks.current, `recording-${stampName}.${ext}`, { type: mime }));
        setRec(null);
      };
      r.start(1000);
      setSecs(0);
      setRec(r);
    } catch {
      setErr("Microphone blocked. Allow it in the browser's address bar.");
    }
  };

  if (rec)
    return (
      <button type="button" className="btn btn-dark animate-pulse-ring h-12 px-5 text-[15px]" onClick={() => rec.stop()}>
        <Square className="h-3.5 w-3.5 fill-current text-red-400" /> Stop · {clock(secs)}
      </button>
    );
  return (
    <span className="flex flex-col items-center">
      <button type="button" className="btn btn-secondary h-12 px-5 text-[15px]" onClick={start}>
        <Mic className="h-4 w-4 text-red-500" /> Record
      </button>
      {err ? <span className="mt-1 text-[12px] text-red-600">{err}</span> : null}
    </span>
  );
}
