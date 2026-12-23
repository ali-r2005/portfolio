/**
 * Brand slot: the sleeping-eye mark (closed lid, lashes, a star rising above)
 * and the name as a wide wordmark. The favicon and app icons in src/app and
 * public/ are drawn from the same mark. Gradients live in ThermalFilter.
 */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={`logo-mark ${className}`}>
      <path d="M14 52 Q50 84 86 52" fill="none" stroke="url(#logo-heat)" strokeWidth="8" strokeLinecap="round" />
      <path
        d="M29 64 L23 76 M50 69 L50 82 M71 64 L77 76"
        fill="none"
        stroke="url(#logo-heat)"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path className="logo-star" d="M50 14 L54 27 L67 31 L54 35 L50 48 L46 35 L33 31 L46 27 Z" fill="url(#logo-gold)" />
    </svg>
  )
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`logo inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className="h-7 w-7 shrink-0" />
      <span className="font-[family-name:var(--font-unbounded)] text-[0.8rem] font-normal uppercase tracking-[0.22em] text-white">
        Ali Rami
      </span>
    </span>
  )
}
