"use client"

import { useEffect, useRef } from "react"

/**
 * A statement that lights up word by word as you scroll through it, like a
 * thought slowly coming into focus. One CSS variable write per frame.
 */
export function ScrollWords({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const words = text.split(" ")

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1")
      return
    }
    let raf = 0
    let lastP = -1
    const frame = () => {
      raf = requestAnimationFrame(frame)
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      // Starts lighting when the top reaches 85% of the screen, done at 35%
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5 + r.height * 0.6)))
      if (Math.abs(p - lastP) > 0.002) {
        lastP = p
        el.style.setProperty("--p", p.toFixed(3))
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <p ref={ref} className={className} style={{ "--n": words.length, "--p": 0 } as React.CSSProperties}>
      {words.map((w, i) => (
        <span key={i} className="scroll-word" style={{ "--i": i } as React.CSSProperties}>
          {w}{" "}
        </span>
      ))}
    </p>
  )
}
