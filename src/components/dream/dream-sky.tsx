"use client"

import { useEffect, useRef } from "react"
import { dream } from "./dream-store"

/**
 * The night sky in one canvas, built for smoothness:
 *  - faint stars are painted once into an offscreen layer and slid with parallax
 *  - brighter stars use a pre-rendered glow sprite and twinkle; when you scroll
 *    fast they stretch into streaks, as if you were falling through them
 *  - falling stars drift down and speed up with your scroll speed
 *  - now and then a shooting star crosses the sky
 * Everything fades out as the page reaches dawn.
 */

type Bright = { x: number; y: number; z: number; s: number; a: number; f: number; p: number; tint: number }
type Fall = { x: number; y: number; z: number; a: number; tint: number }
type Shoot = { x: number; y: number; vx: number; vy: number; life: number; max: number }

const TINTS: [number, number, number][] = [
  [255, 255, 255],
  [208, 220, 255],
  [255, 236, 214],
  [232, 214, 255],
]

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

function sprite(size: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas")
  c.width = size
  c.height = size
  const ctx = c.getContext("2d")!
  paint(ctx)
  return c
}

export function DreamSky() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    // Glow sprite per tint, and a vertical trail sprite per tint
    const glows = TINTS.map(([r, g, b]) =>
      sprite(64, (c) => {
        const grad = c.createRadialGradient(32, 32, 0, 32, 32, 32)
        grad.addColorStop(0, `rgba(255,255,255,1)`)
        grad.addColorStop(0.08, `rgba(${r},${g},${b},0.9)`)
        grad.addColorStop(0.25, `rgba(${r},${g},${b},0.22)`)
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
        c.fillStyle = grad
        c.fillRect(0, 0, 64, 64)
      }),
    )
    const trails = TINTS.map(([r, g, b]) => {
      const c = document.createElement("canvas")
      c.width = 4
      c.height = 128
      const x = c.getContext("2d")!
      const grad = x.createLinearGradient(0, 0, 0, 128)
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`)
      grad.addColorStop(1, `rgba(${r},${g},${b},1)`)
      x.fillStyle = grad
      x.fillRect(0, 0, 4, 128)
      return c
    })

    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let last = performance.now()
    let field: HTMLCanvasElement | null = null
    let bright: Bright[] = []
    let falls: Fall[] = []
    let shoot: Shoot | null = null
    let nextShoot = performance.now() + 4000
    let speed = 0 // smoothed |scroll speed| in px/s

    // Seeded random so the sky looks the same on every visit
    let seed = 20260617
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296
    }

    const build = () => {
      seed = 20260617
      const mobile = w < 768

      // Faint field, painted once
      field = document.createElement("canvas")
      field.width = Math.ceil(w * dpr)
      field.height = Math.ceil(h * dpr)
      const f = field.getContext("2d")!
      f.scale(dpr, dpr)
      const faint = Math.round((w * h) / (mobile ? 2600 : 1700))
      for (let i = 0; i < faint; i++) {
        const [r, g, b] = TINTS[Math.floor(rand() * TINTS.length)]
        const a = 0.12 + 0.55 * Math.pow(rand(), 2.4)
        f.fillStyle = `rgba(${r},${g},${b},${a})`
        f.beginPath()
        f.arc(rand() * w, rand() * h, 0.3 + 0.55 * Math.pow(rand(), 3), 0, Math.PI * 2)
        f.fill()
      }

      bright = Array.from({ length: Math.round((w * h) / (mobile ? 26000 : 17000)) }, () => ({
        x: rand() * w,
        y: rand() * h,
        z: 0.3 + rand() * 0.7,
        s: 6 + Math.pow(rand(), 3) * 16,
        a: 0.45 + rand() * 0.55,
        f: 0.5 + rand() * 1.8,
        p: rand() * Math.PI * 2,
        tint: Math.floor(rand() * TINTS.length),
      }))

      falls = Array.from({ length: mobile ? 18 : 34 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: 0.3 + Math.random() * 0.7,
        a: 0.4 + Math.random() * 0.5,
        tint: Math.floor(Math.random() * TINTS.length),
      }))
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.ceil(w * dpr)
      canvas.height = Math.ceil(h * dpr)
      build()
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = reduceMotion ? 0 : now / 1000
      const depth = clamp01(dream.depth)
      const fade = 1 - smooth(0.6, 0.97, depth)

      // Scroll speed (Lenis gives px per frame); eased so it swells and settles
      const inst = Math.abs(dream.velocity) * 60
      speed += (inst - speed) * (1 - Math.exp(-dt * 7))
      const warp = Math.min(speed / 2400, 1) // 0 → 1

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      if (fade <= 0.002) {
        raf = requestAnimationFrame(frame)
        return
      }
      ctx.globalAlpha = fade

      // Faint field: two copies, slid upward with a gentle parallax
      if (field) {
        let off = (depth * 220) % h
        if (off < 0) off += h
        ctx.drawImage(field, 0, -off, w, h)
        ctx.drawImage(field, 0, h - off, w, h)
      }

      ctx.globalCompositeOperation = "lighter"

      // Bright stars: twinkle; stretch into streaks while scrolling fast
      for (const s of bright) {
        let y = (s.y - depth * 520 * s.z) % h
        if (y < 0) y += h
        const tw = 0.7 + 0.3 * Math.sin(t * s.f + s.p)
        const a = s.a * tw * fade
        const size = s.s * (0.85 + 0.15 * tw)
        ctx.globalAlpha = a
        ctx.drawImage(glows[s.tint], s.x - size / 2, y - size / 2, size, size)
        if (warp > 0.02) {
          const len = warp * 90 * s.z
          ctx.globalAlpha = a * warp * 0.8
          ctx.drawImage(trails[s.tint], s.x - 0.6, y - len, 1.2, len)
        }
      }

      // Falling stars
      for (const f of falls) {
        const v = (26 + speed * 0.85) * f.z
        f.y += v * dt
        if (f.y > h + 60) {
          f.y = -20 - Math.random() * 120
          f.x = Math.random() * w
        }
        const len = Math.min(220, 8 + v * 0.06) * f.z
        ctx.globalAlpha = f.a * fade
        ctx.drawImage(trails[f.tint], f.x - 0.7, f.y - len, 1.4, len)
        ctx.drawImage(glows[f.tint], f.x - 4, f.y - 4, 8, 8)
      }

      // Occasional shooting star
      if (!reduceMotion && !shoot && now > nextShoot) {
        const dir = Math.random() < 0.5 ? -1 : 1
        const max = 0.9 + Math.random() * 0.5
        shoot = {
          x: w * (dir > 0 ? 0.1 + Math.random() * 0.4 : 0.5 + Math.random() * 0.4),
          y: h * (0.05 + Math.random() * 0.3),
          vx: dir * (700 + Math.random() * 400),
          vy: 260 + Math.random() * 200,
          life: max,
          max,
        }
        nextShoot = now + 6000 + Math.random() * 9000
      }
      if (shoot) {
        shoot.life -= dt
        shoot.x += shoot.vx * dt
        shoot.y += shoot.vy * dt
        const k = shoot.life / shoot.max
        if (k <= 0) shoot = null
        else {
          const a = Math.sin(Math.PI * k) * fade
          const tl = 0.16
          const g = ctx.createLinearGradient(shoot.x - shoot.vx * tl, shoot.y - shoot.vy * tl, shoot.x, shoot.y)
          g.addColorStop(0, "rgba(255,230,210,0)")
          g.addColorStop(1, `rgba(255,240,225,${a})`)
          ctx.globalAlpha = 1
          ctx.strokeStyle = g
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.moveTo(shoot.x - shoot.vx * tl, shoot.y - shoot.vy * tl)
          ctx.lineTo(shoot.x, shoot.y)
          ctx.stroke()
          ctx.globalAlpha = a
          ctx.drawImage(glows[2], shoot.x - 10, shoot.y - 10, 20, 20)
        }
      }

      ctx.globalCompositeOperation = "source-over"
      ctx.globalAlpha = 1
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
