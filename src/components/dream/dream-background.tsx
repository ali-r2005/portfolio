"use client"

import { useEffect, useRef } from "react"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import "./dream.css"
import { DreamSky } from "./dream-sky"
import { dream } from "./dream-store"

/**
 * The dream behind every page, and the one scroll controller for the site.
 *
 * Lenis gives smooth, inertial scrolling. Each frame we publish scroll depth
 * (0 = night, 1 = dawn) and speed to the shared store, and write `--depth`
 * only on the background element, so the page itself is never restyled.
 */
export function DreamBackground() {
  const bgRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bg = bgRef.current
    if (!bg) return
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const lenis = reduceMotion
      ? null
      : new Lenis({
          lerp: 0.085,
          smoothWheel: true,
          anchors: { offset: -96 },
          autoRaf: false,
        })
    dream.lenis = lenis

    let raf = 0
    let lastY = window.scrollY
    let written = -1

    const tick = (time: number) => {
      lenis?.raf(time)
      const y = lenis ? lenis.scroll : window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      dream.scroll = y
      dream.depth = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0
      dream.velocity = lenis ? lenis.velocity : y - lastY
      lastY = y

      if (Math.abs(dream.depth - written) > 0.0008) {
        written = dream.depth
        bg.style.setProperty("--depth", written.toFixed(4))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      lenis?.destroy()
      dream.lenis = null
    }
  }, [])

  return (
    <>
      <div ref={bgRef} className="dream-bg" aria-hidden="true">
        <div className="dream-sky dream-sky-night" />
        <div className="dream-sky dream-sky-mid" />
        <div className="dream-sky dream-sky-dawn" />
        <div className="dream-aurora dream-aurora-a" />
        <div className="dream-aurora dream-aurora-b" />
        <div className="dream-blob dream-blob-a" />
        <div className="dream-blob dream-blob-b" />
        <DreamSky />
        <div className="dream-cloud dream-cloud-a" />
        <div className="dream-cloud dream-cloud-b" />
        <div className="dream-cloud dream-cloud-c" />
        <div className="dream-vignette" />
      </div>
      <div className="dream-grain" aria-hidden="true" />
    </>
  )
}
