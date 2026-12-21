"use client"

import { useEffect } from "react"
import "./dream.css"
import { DreamStars } from "./dream-stars"
import { DreamFalling } from "./dream-falling"
import { DreamMelt } from "./dream-melt"

/**
 * The night sky behind every page: gradient sky, drifting colour, stars,
 * vignette and film grain. The home page adds its hands and moon on top.
 * A scroll controller writes `--depth` (0 → 1) on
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

        <DreamStars />
        <DreamFalling />

        <div className="dream-vignette" />
      </div>

      <DreamMelt />

      {/* Film grain sits above all content */}
      <div className="dream-grain" aria-hidden="true" />
    </>
  )
}
