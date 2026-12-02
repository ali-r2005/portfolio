"use client"

import { useEffect } from "react"
import "./dream.css"
import { ThermalHands } from "./thermal-hands"

/**
 * Four-point sparkles scattered around the scene (SVG user units, 1000x1400).
 * `d` is the twinkle delay in seconds, `s` the scale.
 */
const SPARKLES = [
  { x: 140, y: 210, s: 1.1, d: 0 },
  { x: 860, y: 140, s: 0.8, d: 0.6 },
  { x: 300, y: 470, s: 0.7, d: 1.4 },
  { x: 780, y: 520, s: 1, d: 0.3 },
  { x: 110, y: 760, s: 0.9, d: 2.1 },
  { x: 900, y: 820, s: 0.7, d: 1.1 },
  { x: 610, y: 980, s: 0.8, d: 1.8 },
  { x: 230, y: 1180, s: 1.1, d: 0.9 },
  { x: 820, y: 1240, s: 0.9, d: 2.5 },
  { x: 480, y: 250, s: 0.6, d: 1.6 },
  { x: 690, y: 330, s: 0.7, d: 2.8 },
  { x: 350, y: 880, s: 0.6, d: 0.2 },
]

/**
 * Fixed, full-screen dream. A scroll controller writes `--depth` (0 → 1) on
 * the root element, eased so the background lags slightly behind the page, and
 * all layers react to it in pure CSS.
 */
export function DreamBackground() {
  useEffect(() => {
    const root = document.documentElement
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let target = 0
    let current = 0
    let raf = 0
    let last = 0

    const readTarget = () => {
      const max = root.scrollHeight - window.innerHeight
      target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
    }

    const tick = (now: number) => {
      // Ease toward the scroll position for a floaty, dreamy lag.
      // Time-based so the feel is the same at any frame rate.
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      current += (target - current) * (reduceMotion ? 1 : 1 - Math.exp(-dt * 5))
      if (Math.abs(target - current) < 0.0004) current = target
      root.style.setProperty("--depth", current.toFixed(4))
      raf = current === target ? 0 : requestAnimationFrame(tick)
    }

    const kick = () => {
      readTarget()
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }

    kick()
    window.addEventListener("scroll", kick, { passive: true })
    window.addEventListener("resize", kick)

    return () => {
      window.removeEventListener("scroll", kick)
      window.removeEventListener("resize", kick)
      if (raf) cancelAnimationFrame(raf)
      root.style.removeProperty("--depth")
    }
  }, [])

  return (
    <>
      <div className="dream-bg" aria-hidden="true">
        <div className="dream-sky dream-sky-night" />
        <div className="dream-sky dream-sky-mid" />
        <div className="dream-sky dream-sky-dawn" />
        <div className="dream-blob dream-blob-a" />
        <div className="dream-blob dream-blob-b" />

        <ThermalHands />

        <svg className="dream-art" viewBox="0 0 1000 1400" preserveAspectRatio="xMidYMid slice" focusable="false">
          <defs>
            <path id="dream-spark" d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10Z" fill="#e9c8ff" />
          </defs>
          {SPARKLES.map((p, i) => (
            <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s * 1.6})`}>
              <use href="#dream-spark" className="dream-spark" style={{ animationDelay: `${p.d}s` }} />
            </g>
          ))}
        </svg>

        <div className="dream-vignette" />
      </div>

      {/* Film grain sits above all content */}
      <div className="dream-grain" aria-hidden="true" />
    </>
  )
}
