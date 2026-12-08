export function LogoMark({ className = "h-8 w-auto" }: { className?: string }) {
  // Clapperboard with "09" — redrawn from 09 Cinema's Instagram branding.
  return (
    <svg viewBox="0 0 64 52" className={className} aria-hidden>
      <g fill="#E50914">
        <path d="M4 14 L56 4 L58 12 L6 22 Z" />
        <rect x="4" y="20" width="56" height="30" rx="4" />
      </g>
      <g fill="#0b0b0f">
        <path d="M15 12.5 L22 11 L19 17 L12 18.4 Z" />
        <path d="M29 9.8 L36 8.4 L33 14.4 L26 15.8 Z" />
        <path d="M43 7.2 L50 5.8 L47 11.8 L40 13.2 Z" />
        <rect x="10" y="25" width="44" height="20" rx="3" />
      </g>
      <text x="32" y="41.5" textAnchor="middle" fontFamily="Arial Black, Arial, sans-serif" fontWeight="900" fontSize="17" fill="#E50914">
        09
      </text>
    </svg>
  );
}

export function Logo({ tagline = true }: { tagline?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <LogoMark className="h-8 w-auto" />
      <span className="leading-none">
        <span className="font-display block text-2xl tracking-[0.12em] text-white">CINEMA</span>
        {tagline && (
          <span className="block whitespace-nowrap text-[6.5px] font-semibold uppercase tracking-[0.22em] text-white/60 sm:text-[7px] sm:tracking-[0.3em]">
            ...where stories come alive
          </span>
        )}
      </span>
    </span>
  );
}
