"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

/** toast("Copied") from anywhere; one small message at the bottom of the screen. */
export function toast(text: string) {
  window.dispatchEvent(new CustomEvent("cl-toast", { detail: text }));
}

export function Toaster() {
  const [msg, setMsg] = useState<{ text: string; id: number } | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      setMsg({ text: String((e as CustomEvent).detail), id: Date.now() });
      clearTimeout(t);
      t = setTimeout(() => setMsg(null), 2200);
    };
    window.addEventListener("cl-toast", on);
    return () => window.removeEventListener("cl-toast", on);
  }, []);
  if (!msg) return null;
  return (
    <div
      key={msg.id}
      role="status"
      className="fixed bottom-6 left-1/2 z-[120] flex items-center gap-2 rounded-full bg-[color:var(--fg)] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[var(--shadow-lg)]"
      style={{ animation: "toastIn 0.3s var(--ease) both", transform: "translateX(-50%)" }}
    >
      <CheckCircle2 className="h-4 w-4 text-emerald-400" /> {msg.text}
    </div>
  );
}
