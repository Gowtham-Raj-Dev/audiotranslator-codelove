"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

export type Option = { value: string; label: string; hint?: string; icon?: ReactNode };

/** A dropdown that matches the site (search box when the list is long). */
export function Select({ value, options, onChange, label, searchable, className = "", disabled }: { value: string; options: Option[]; onChange: (v: string) => void; label?: string; searchable?: boolean; className?: string; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const list = q ? options.filter((o) => `${o.label} ${o.hint ?? ""}`.toLowerCase().includes(q.toLowerCase())) : options;

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => {
          setOpen((o) => !o);
          setQ("");
        }}
        className="field flex items-center justify-between gap-2 text-left disabled:opacity-50"
      >
        <span className="flex min-w-0 items-center gap-2">
          {current?.icon}
          <span className="truncate font-medium">{current?.label}</span>
          {current?.hint ? <span className="hidden truncate text-[12.5px] text-[color:var(--subtle)] sm:inline">{current.hint}</span> : null}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-[color:var(--subtle)] transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="animate-pop absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-[24px] border border-[color:var(--border)] bg-white shadow-[var(--shadow-lg)]">
          {searchable ? (
            <div className="m-1.5 mb-0 flex items-center gap-2 rounded-full bg-[color:var(--card-alt)] px-3.5">
              <Search className="h-4 w-4 text-[color:var(--subtle)]" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="h-10 w-full bg-transparent text-[14px] outline-none" />
            </div>
          ) : null}
          <ul role="listbox" className="max-h-72 overflow-y-auto p-1.5">
            {list.map((o) => (
              <li key={o.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={o.value === value}
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-full px-3.5 py-2 text-left text-[14px] transition-colors ${o.value === value ? "bg-[color:var(--accent-soft)] text-[color:var(--accent-hover)]" : "hover:bg-[color:var(--bg-alt)]"}`}
                >
                  {o.icon}
                  <span className="font-medium">{o.label}</span>
                  {o.hint ? <span className="truncate text-[12.5px] text-[color:var(--subtle)]">{o.hint}</span> : null}
                  {o.value === value ? <Check className="ml-auto h-4 w-4 shrink-0" /> : null}
                </button>
              </li>
            ))}
            {!list.length ? <li className="px-3 py-3 text-[13px] text-[color:var(--subtle)]">No match</li> : null}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Two or three choices side by side, with a sliding highlight. */
export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void }) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div className="segmented" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} role="tablist">
      <span className="segmented-thumb" style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${i * 100}%)` }} />
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} data-active={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
