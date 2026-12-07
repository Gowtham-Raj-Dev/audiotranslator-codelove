"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, KeyRound, Loader2, ShieldCheck, Trash2, X } from "lucide-react";
import { checkKey, getKey, maskKey, setKey } from "@/lib/engine/gemini";
import { toast } from "@/components/Toast";

export const openKeyDialog = () => window.dispatchEvent(new Event("cl-open-key"));

/** The saved Gemini key ("" when none), kept in step across components. */
export function useGeminiKey(): string {
  const [key, setK] = useState("");
  useEffect(() => {
    const read = () => setK(getKey());
    read();
    window.addEventListener("cl-key", read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener("cl-key", read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return key;
}

const STEPS = [
  { t: "Open Google AI Studio", d: "Sign in with any Google account. It's free, no card needed." },
  { t: "Click “Create API key”", d: "Pick any project (or let it make one) and copy the key." },
  { t: "Paste it here and save", d: "It stays in this browser only. We never see it." },
];

export function KeyDialog() {
  const saved = useGeminiKey();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [models, setModels] = useState<string[]>([]);

  useEffect(() => {
    const on = () => {
      setOpen(true);
      setErr("");
      setValue("");
    };
    window.addEventListener("cl-open-key", on);
    return () => window.removeEventListener("cl-open-key", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", esc);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (!open) return null;

  const save = async () => {
    const k = value.trim();
    if (!k) return setErr("Paste your key first.");
    setBusy(true);
    setErr("");
    try {
      const m = await checkKey(k);
      setKey(k);
      setModels(m);
      toast("Key saved. Gemini engine is ready");
      setTimeout(() => setOpen(false), 900);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't check the key.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/30 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" onClick={() => setOpen(false)} style={{ animation: "fadeIn 0.2s both" }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="key-title"
        className="panel animate-pop max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-b-none p-5 sm:rounded-b-[32px] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[color:var(--accent)] text-white shadow-[var(--shadow-glow)]">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h2 id="key-title" className="text-[21px] font-bold">Your free Gemini key</h2>
              <p className="text-[13px] text-[color:var(--muted)]">Turns on the most accurate engine. Free from Google.</p>
            </div>
          </div>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        {saved ? (
          <div className="mt-5 flex items-center justify-between gap-3 rounded-full border border-emerald-200 bg-emerald-50 py-2 pl-5 pr-2">
            <span className="flex items-center gap-2 text-[13.5px] font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" /> Saved: <span className="font-mono font-medium">{maskKey(saved)}</span>
            </span>
            <button
              className="btn btn-ghost h-8 px-2.5 text-[12.5px] !text-red-600 hover:!bg-red-50"
              onClick={() => {
                setKey("");
                toast("Key removed from this browser");
              }}
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
        ) : null}

        <ol className="mt-6 space-y-2.5">
          {STEPS.map((s, i) => (
            <li key={s.t} className="flex gap-3 rounded-[22px] bg-[color:var(--bg-alt)] p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[color:var(--accent)] text-[12px] font-bold text-white">{i + 1}</span>
              <span>
                <span className="block text-[14px] font-semibold">{s.t}</span>
                <span className="block text-[13px] text-[color:var(--muted)]">{s.d}</span>
              </span>
            </li>
          ))}
        </ol>

        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="btn btn-secondary mt-5 h-11 w-full text-[14px]">
          Open Google AI Studio <ExternalLink className="h-4 w-4" />
        </a>

        <label htmlFor="gkey" className="label mt-6 block px-1">
          {saved ? "Replace with a new key" : "Paste your key"}
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="gkey"
            className="field font-mono"
            placeholder="AIza…"
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && save()}
          />
          <button className="btn btn-primary h-11 shrink-0 px-5 text-[14px]" onClick={save} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
          </button>
        </div>
        {err ? <p className="animate-fade-in mt-2 text-[13px] font-medium text-red-600">{err}</p> : null}
        {models.length ? <p className="animate-fade-in mt-2 text-[12.5px] text-emerald-700">Key works. Using {models[0]}.</p> : null}

        <p className="mt-5 flex gap-2 rounded-[22px] bg-[color:var(--accent-soft)] p-4 text-[12.5px] leading-relaxed text-[color:var(--muted)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            The key is saved only in this browser. Your audio goes straight from your device to Google, never to our server. On Google&apos;s free tier there is a daily limit, and Google may use free-tier data to improve its products.{" "}
            <a href="/free-gemini-api-key/" className="font-semibold text-[color:var(--accent)] underline underline-offset-2">
              Full guide
            </a>
          </span>
        </p>
      </div>
    </div>
  );
}
