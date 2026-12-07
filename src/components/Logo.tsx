/** The mark: sound bars turning into the letter A (speech → English). Same drawing as public/icon.svg. */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="var(--accent, #16A34A)" />
      <rect x="10" y="26" width="5" height="12" rx="2.5" fill="#fff" />
      <rect x="18" y="19" width="5" height="26" rx="2.5" fill="#fff" />
      <rect x="26" y="27" width="5" height="10" rx="2.5" fill="#fff" opacity=".85" />
      <path d="M37 44 L45 20 L53 44 M40.2 35.5 H49.8" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ sub = true }: { sub?: boolean }) {
  return (
    <span className="group flex items-center gap-2.5">
      <span className="transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105">
        <LogoMark className="h-8 w-8 sm:h-9 sm:w-9" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[16.5px] font-bold tracking-tight sm:text-[18px]">
          Audio <span className="accent-text">Translator</span>
        </span>
        {sub ? <span className="mt-1 text-[10px] font-semibold text-[color:var(--subtle)]">by CodeLove</span> : null}
      </span>
    </span>
  );
}
