/**
 * Brand slot. The real logo is coming: replace only this component.
 * For now: a small crescent and the name as a wide wordmark.
 */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className="h-3.5 w-3.5 rounded-full shadow-[inset_-4px_-1px_0_0_#ffd28a] [transform:rotate(-30deg)]"
      />
      <span className="font-[family-name:var(--font-unbounded)] text-[0.8rem] font-normal uppercase tracking-[0.22em] text-white">
        Ali Rami
      </span>
    </span>
  )
}
