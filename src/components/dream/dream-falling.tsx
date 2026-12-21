"use client"

import { useEffect, useRef } from "react"

/**
 * Stars that fall through the night sky. They drift slowly at rest and fall
 * faster, with longer glowing trails, the faster the visitor scrolls.
 */

type Drop = { x: number; y: number; z: number; r: number; a: number; rgb: string }

const TINTS = ["255,255,255", "205,218,255", "255,238,214", "228,210,255"]

export function DreamFalling() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const root = document.documentElement
    let drops: Drop[] = []
    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let last = performance.now()
    let lastScroll = window.scrollY
    let boost = 0 // smoothed scroll speed in px/s

    const make = (spawnAnywhere: boolean): Drop => ({
      x: Math.random() * w,
      y: spawnAnywhere ? Math.random() * h : -20 - Math.random() * 80,
      z: 0.3 + Math.random() * 0.7, // depth: nearer stars fall faster and look brighter
      r: 0.5 + Math.random() * 1.1,
      a: 0.45 + Math.random() * 0.55,
      rgb: TINTS[Math.floor(Math.random() * TINTS.length)],
    })

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.ceil(w * dpr)
      canvas.height = Math.ceil(h * dpr)
      const count = w < 768 ? 28 : 55
      drops = Array.from({ length: count }, () => make(true))
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      // Scroll speed, smoothed so it ramps up and settles back gently
      const sy = window.scrollY
      const inst = dt > 0 ? Math.abs(sy - lastScroll) / dt : 0
      lastScroll = sy
      boost += (inst - boost) * (1 - Math.exp(-dt * 6))

      const depth = parseFloat(root.style.getPropertyValue("--depth") || "0") || 0
      const t = Math.min(1, Math.max(0, (depth - 0.55) / 0.4))
      const fade = 1 - t * t * (3 - 2 * t)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const speedBoost = Math.min(boost, 4000)
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i]
        const v = (28 + speedBoost * 0.9) * d.z // px/s
        d.y += v * dt
        if (d.y > h + 40) {
          drops[i] = make(false)
          continue
        }

        const trail = Math.min(260, 6 + v * 0.07) * d.z
        const alpha = d.a * fade
        if (alpha < 0.02) continue

        const g = ctx.createLinearGradient(d.x, d.y - trail, d.x, d.y)
        g.addColorStop(0, `rgba(${d.rgb},0)`)
        g.addColorStop(1, `rgba(${d.rgb},${alpha})`)
        ctx.strokeStyle = g
        ctx.lineWidth = d.r
        ctx.lineCap = "round"
        ctx.beginPath()
        ctx.moveTo(d.x, d.y - trail)
        ctx.lineTo(d.x, d.y)
        ctx.stroke()

        ctx.fillStyle = `rgba(${d.rgb},${alpha})`
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r * 0.8, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(frame)
    }

    resize()
    window.addEventListener("resize", resize)
    raf = requestAnimationFrame(frame)

    return () => {
      window.removeEventListener("resize", resize)
      cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={ref} className="dream-stars" />
}
