"use client";

import { KeyRound } from "lucide-react";
import { openKeyDialog, useGeminiKey } from "@/components/KeyDialog";

export function KeyButton() {
  const key = useGeminiKey();
  return (
    <button onClick={openKeyDialog} className="btn btn-primary h-12 px-6 text-[15px] !no-underline">
      <KeyRound className="h-4 w-4" /> {key ? "Change or remove my key" : "Paste my key"}
    </button>
  );
}
