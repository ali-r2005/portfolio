/**
 * Shared scroll state for every dream effect.
 *
 * One scroll controller (DreamBackground, driven by Lenis) writes here once per
 * frame; canvases and WebGL read it. Nothing writes CSS variables on <html>,
 * which used to restyle the whole page on every scroll frame.
 */
type Scroller = { stop: () => void; start: () => void; scrollTo: (target: number | string | HTMLElement, opts?: { immediate?: boolean; offset?: number }) => void }

export const dream = {
  /** 0 = top of the page (deep night) → 1 = bottom (dawn). */
  depth: 0,
  /** Scroll speed in px per frame, signed (positive = scrolling down). */
  velocity: 0,
  /** Current scroll position in px (smoothed by Lenis when it is on). */
  scroll: 0,
  /** The Lenis instance, when smooth scrolling is on. */
  lenis: null as Scroller | null,
}
