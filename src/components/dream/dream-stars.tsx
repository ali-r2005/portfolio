"use client"

import { useEffect, useRef } from "react"

/**
 * A realistic night sky: hundreds of tiny pin-point stars with a natural
 * spread of sizes and brightness (mostly faint, a few bright ones with a soft
 * bloom and faint diffraction spikes), slight colour temperature differences,
 * gentle scintillation, and a little parallax as you scroll. Stars fade out
 * as the page reaches dawn.
 */

type Star = {
  x: number
  y: number
  r: number
  a: number
  rgb: string
  tw: number // twinkle amount
  f: number // twinkle speed
  p: number // twinkle phase
  z: number // parallax depth
  spikes: boolean
}

const TINTS = ["255,255,255", "205,218,255", "255,238,214", "228,210,255", "255,250,240"]

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export function DreamStars() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const root = document.documentElement
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let stars: Star[] = []
    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let lastDraw = 0

    // Seeded random so the sky is the same on every visit
    let seed = 20260617
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296
    }

    const build = () => {
      seed = 20260617
      const mobile = window.innerWidth < 768
      const count = Math.round((w * h) / (mobile ? 3200 : 2100))
      stars = Array.from({ length: count }, () => {
        const m = rand()
        // Most stars are faint pin-pricks; a few are bright (power-law spread)
        const r = 0.3 + 1.25 * Math.pow(m, 7)
        const bright = r > 0.95
        return {
          x: rand() * w,
          y: rand() * h,
          r,
          a: 0.18 + 0.82 * Math.pow(rand(), 2.2) * (bright ? 1 : 0.85),
          rgb: TINTS[Math.floor(rand() * TINTS.length)],
          tw: bright ? 0.25 + rand() * 0.35 : rand() * 0.3,
          f: 0.6 + rand() * 2.2,
          p: rand() * Math.PI * 2,
          z: 0.25 + rand() * 0.75,
          spikes: r > 1.3,
        }
      })
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.ceil(w * dpr)
      canvas.height = Math.ceil(h * dpr)
      build()
      draw(performance.now())
    }

    const draw = (now: number) => {
      const depth = clamp01(parseFloat(root.style.getPropertyValue("--depth") || "0") || 0)
      const fade = 1 - smooth(0.55, 0.95, depth)
      const t = reduceMotion ? 0 : now / 1000

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      if (fade <= 0.001) return

      for (const s of stars) {
        // Drift up a little as you scroll, wrapping around the screen
        let y = (s.y - depth * 160 * s.z) % h
        if (y < 0) y += h
        const flicker = 1 - s.tw * (0.5 + 0.5 * Math.sin(t * s.f + s.p)) * (0.6 + 0.4 * Math.sin(t * s.f * 2.3 + s.p * 1.7))
        const alpha = s.a * flicker * fade
        if (alpha < 0.02) continue

        if (s.r > 0.95) {
          // Soft bloom around brighter stars
          const g = ctx.createRadialGradient(s.x, y, 0, s.x, y, s.r * 7)
          g.addColorStop(0, `rgba(${s.rgb},${alpha * 0.35})`)
          g.addColorStop(1, `rgba(${s.rgb},0)`)
          ctx.fillStyle = g
          ctx.fillRect(s.x - s.r * 7, y - s.r * 7, s.r * 14, s.r * 14)
        }

        if (s.spikes) {
          // Faint diffraction spikes, like a real long-exposure photo
          const len = s.r * 9
          ctx.strokeStyle = `rgba(${s.rgb},${alpha * 0.28})`
          ctx.lineWidth = 0.6
          ctx.beginPath()
          ctx.moveTo(s.x - len, y)
          ctx.lineTo(s.x + len, y)
          ctx.moveTo(s.x, y - len)
          ctx.lineTo(s.x, y + len)
          ctx.stroke()
        }

        ctx.fillStyle = `rgba(${s.rgb},${alpha})`
        ctx.beginPath()
        ctx.arc(s.x, y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const loop = (now: number) => {
      // ~30 fps is plenty for slow scintillation
      if (now - lastDraw > 33) {
        lastDraw = now
        draw(now)
      }
      raf = requestAnimationFrame(loop)
    }

    const onScroll = () => draw(performance.now())

    resize()
    window.addEventListener("resize", resize)
    if (reduceMotion) {
      window.addEventListener("scroll", onScroll, { passive: true })
    } else {
      raf = requestAnimationFrame(loop)
    }

    return () => {
      window.removeEventListener("resize", resize)
      window.removeEventListener("scroll", onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={ref} className="dream-stars" />
}
