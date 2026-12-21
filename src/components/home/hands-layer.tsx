"use client"

import { useEffect, useRef } from "react"
import { ThermalHands } from "@/components/dream/thermal-hands"
import { dream } from "@/components/dream/dream-store"

/**
 * The thermal hands + moon, fixed behind the home page. Full strength in the
 * hero, softly dimmed once you scroll into the content so the text stays
 * readable. (Temporary: a new concept for the hands is pending.)
 */
export function HandsLayer() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    let last = -1
    const frame = () => {
      raf = requestAnimationFrame(frame)
      const vh = window.innerHeight
      const t = Math.min(1, Math.max(0, (dream.scroll - vh * 0.15) / (vh * 0.75)))
      const o = 1 - 0.68 * t * t * (3 - 2 * t)
      if (Math.abs(o - last) > 0.004) {
        last = o
        el.style.opacity = o.toFixed(3)
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div ref={ref} className="dream-layer" aria-hidden="true">
      <ThermalHands />
    </div>
  )
}
