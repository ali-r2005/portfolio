/**
 * The site mark. It is a plain wordmark on purpose: the real logo is not
 * ready yet. When it is, replace the contents of this one component (an image
 * or an SVG) and the navbar and footer both pick it up.
 */
export function Logo({ className = "" }: { className?: string }) {
  return <span className={`ds-wordmark ${className}`}>Ali Rami</span>
}
