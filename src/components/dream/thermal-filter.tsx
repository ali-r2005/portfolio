/**
 * SVG gradient map: brightness → thermal ramp (indigo → violet → magenta →
 * orange → gold), the same look as the hands. Use with `filter: url(#thermal)`.
 * Also holds the shared heat/gold gradients used by the logo mark.
 * Rendered once in the layout; definitions only, nothing visible.
 */
export function ThermalFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <linearGradient id="logo-heat" gradientUnits="userSpaceOnUse" x1="14" y1="82" x2="86" y2="14">
        <stop offset="0" stopColor="#3b2bff" />
        <stop offset="0.35" stopColor="#a01cff" />
        <stop offset="0.6" stopColor="#ff2d7a" />
        <stop offset="0.82" stopColor="#ff8a1f" />
        <stop offset="1" stopColor="#ffe14d" />
      </linearGradient>
      <linearGradient id="logo-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffe14d" />
        <stop offset="1" stopColor="#ff8a3d" />
      </linearGradient>
      <filter id="thermal" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.03 0.2 0.58 1 1 1" />
          <feFuncG type="table" tableValues="0.01 0.12 0.1 0.17 0.52 0.9" />
          <feFuncB type="table" tableValues="0.18 0.95 1 0.47 0.12 0.32" />
        </feComponentTransfer>
      </filter>
    </svg>
  )
}
