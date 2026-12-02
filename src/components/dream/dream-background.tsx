"use client"

import { useEffect } from "react"
import "./dream.css"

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

        <svg
          className="dream-art"
          viewBox="50 200 900 1000"
          preserveAspectRatio="xMidYMid meet"
          overflow="visible"
          focusable="false"
        >
          <defs>
            {/* Thermal gradient: indigo → violet → magenta → orange → yellow */}
            <linearGradient id="dream-heat" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="280">
              <stop offset="0" stopColor="#2a1bff" />
              <stop offset="0.28" stopColor="#7b2cff" />
              <stop offset="0.55" stopColor="#ff2f7e" />
              <stop offset="0.78" stopColor="#ff8a1f" />
              <stop offset="1" stopColor="#ffe84a" />
            </linearGradient>

            {/* Fine scan lines for a heat-camera texture */}
            <pattern id="dream-lines" width="8" height="4" patternUnits="userSpaceOnUse">
              <rect width="8" height="1" fill="#0a0618" opacity="0.35" />
            </pattern>

            {/* One reaching hand, fingers pointing down, drawn in white as a mask */}
            <mask id="dream-hand-mask" maskUnits="userSpaceOnUse" x="-320" y="-950" width="640" height="1350">
              <g fill="#fff">
                {/* forearm */}
                <path d="M-62 -950 H62 L54 -80 H-54 Z" />
                {/* palm */}
                <rect x="-72" y="-110" width="144" height="200" rx="58" />
                {/* fingers: index, middle, ring, pinky */}
                <rect x="-16" y="0" width="32" height="172" rx="16" transform="translate(-50 66) rotate(7)" />
                <rect x="-17" y="0" width="34" height="192" rx="17" transform="translate(-16 70) rotate(1)" />
                <rect x="-16" y="0" width="32" height="178" rx="16" transform="translate(19 68) rotate(-5)" />
                <rect x="-14" y="0" width="28" height="142" rx="14" transform="translate(52 62) rotate(-14)" />
                {/* thumb */}
                <rect x="-18" y="0" width="36" height="128" rx="18" transform="translate(-62 -20) rotate(52)" />
              </g>
            </mask>

            <filter id="dream-glow" x="-30%" y="-10%" width="160%" height="120%">
              <feGaussianBlur stdDeviation="10" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <g id="dream-hand">
              <rect x="-320" y="-950" width="640" height="1350" fill="url(#dream-heat)" mask="url(#dream-hand-mask)" />
              <rect x="-320" y="-950" width="640" height="1350" fill="url(#dream-lines)" mask="url(#dream-hand-mask)" />
            </g>

            {/* Crescent moon */}
            <mask id="dream-moon-mask" maskUnits="userSpaceOnUse" x="380" y="580" width="240" height="240">
              <rect x="380" y="580" width="240" height="240" fill="#000" />
              <circle cx="500" cy="700" r="62" fill="#fff" />
              <circle cx="528" cy="680" r="54" fill="#000" />
            </mask>
            <linearGradient id="dream-moon-grad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#3b4bff" />
              <stop offset="0.5" stopColor="#c04cff" />
              <stop offset="1" stopColor="#ffe24a" />
            </linearGradient>
            <linearGradient id="dream-moon-dawn" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#ff7a2a" />
              <stop offset="1" stopColor="#fff176" />
            </linearGradient>
            <radialGradient id="dream-halo">
              <stop offset="0" stopColor="#ffc850" stopOpacity="0.4" />
              <stop offset="1" stopColor="#ffc850" stopOpacity="0" />
            </radialGradient>

            {/* Sparkle */}
            <path id="dream-spark" d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10Z" fill="#e9c8ff" />
          </defs>

          {/* Sparkles */}
          {SPARKLES.map((p, i) => (
            <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s * 1.6})`}>
              <use href="#dream-spark" className="dream-spark" style={{ animationDelay: `${p.d}s` }} />
            </g>
          ))}

          {/* Moon */}
          <g className="dream-moon">
            <g className="dream-moon-spin">
              <circle cx="500" cy="700" r="150" fill="url(#dream-halo)" />
              <rect
                x="380"
                y="580"
                width="240"
                height="240"
                fill="url(#dream-moon-grad)"
                mask="url(#dream-moon-mask)"
                filter="url(#dream-glow)"
              />
              {/* Warm gold overlay that fades in toward dawn */}
              <rect
                className="dream-moon-dawn"
                x="380"
                y="580"
                width="240"
                height="240"
                fill="url(#dream-moon-dawn)"
                mask="url(#dream-moon-mask)"
              />
            </g>
          </g>

          {/* Top hand reaches down */}
          <g className="dream-hand-top">
            <g className="dream-float-a">
              <use href="#dream-hand" transform="translate(630 300) rotate(-10)" filter="url(#dream-glow)" />
            </g>
          </g>

          {/* Bottom hand reaches up (mirrored and turned) */}
          <g className="dream-hand-bottom">
            <g className="dream-float-b">
              <use href="#dream-hand" transform="translate(370 1100) rotate(188) scale(-1 1)" filter="url(#dream-glow)" />
            </g>
          </g>
        </svg>

        <div className="dream-vignette" />
      </div>

      {/* Film grain sits above all content */}
      <div className="dream-grain" aria-hidden="true" />
    </>
  )
}
