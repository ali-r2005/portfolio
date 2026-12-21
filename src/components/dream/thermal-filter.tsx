/**
 * SVG gradient map: brightness → thermal ramp (indigo → violet → magenta →
 * orange → gold), the same look as the hands. Use with `filter: url(#thermal)`.
 * Rendered once in the layout; it is a filter definition, not an icon.
 */
export function ThermalFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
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
