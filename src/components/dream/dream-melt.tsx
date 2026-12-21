"use client"

import { useEffect, useRef } from "react"

/**
 * Cards dissolve into stars as they scroll away.
 *
 * Once a card's bottom edge rises above the middle of the screen it starts to
 * shrink toward its bottom centre, sways and floats a little, its text fades,
 * it glows and rounds into an orb, sheds sparkles, and finally becomes a star.
 * The star keeps rising at a slower, distant pace and fades into the sky.
 * Everything is driven by scroll position, so scrolling back up reverses it.
 */

type CardState = {
  seed: number
  dir: number
  lift: number
  sway: number
  e: number
  tint: string
}

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; rgb: string }

const TINTS = ["255,236,214", "255,214,170", "232,214,255", "214,226,255", "255,200,220"]

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Final size of the collapsed card, in px, before the star takes over. */
const DOT = 10

export function DreamMelt() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const states = new WeakMap<HTMLElement, CardState>()
    let tracked = new Set<HTMLElement>()
    let sparks: Spark[] = []
    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let last = performance.now()
    let counter = 0

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.ceil(w * dpr)
      canvas.height = Math.ceil(h * dpr)
    }

    const reset = (el: HTMLElement) => {
      el.style.removeProperty("translate")
      el.style.removeProperty("scale")
      el.style.removeProperty("transform-origin")
      el.style.removeProperty("opacity")
      el.style.removeProperty("filter")
      el.style.removeProperty("border-radius")
      el.style.removeProperty("background-image")
      el.style.removeProperty("--melt")
      delete el.dataset.melting
    }

    const isTyping = (el: HTMLElement) => {
      const a = document.activeElement
      return !!a && el.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)
    }

    const emit = (x: number, y: number, rw: number, rh: number, n: number, rgb: string) => {
      for (let i = 0; i < n && sparks.length < 500; i++) {
        // Spawn on the card's outline so it looks like it is crumbling inward
        const side = Math.random()
        const px = side < 0.5 ? x + (Math.random() - 0.5) * rw : x + (Math.random() < 0.5 ? -rw / 2 : rw / 2)
        const py = side < 0.5 ? y + (Math.random() < 0.5 ? -rh / 2 : rh / 2) : y + (Math.random() - 0.5) * rh
        const max = 1.1 + Math.random() * 1.6
        sparks.push({
          x: px,
          y: py,
          vx: (Math.random() - 0.5) * 30 + (x - px) * 0.25,
          vy: -12 - Math.random() * 30,
          life: max,
          max,
          r: 0.4 + Math.random() * 1.1,
          rgb,
        })
      }
    }

    const drawStar = (x: number, y: number, a: number, size: number, rgb: string, t: number, seed: number) => {
      if (a < 0.01) return
      const tw = 0.8 + 0.2 * Math.sin(t * 3.1 + seed * 7) * Math.sin(t * 1.7 + seed)
      const al = a * tw
      const bloom = size * 9
      const g = ctx.createRadialGradient(x, y, 0, x, y, bloom)
      g.addColorStop(0, `rgba(${rgb},${al * 0.55})`)
      g.addColorStop(0.35, `rgba(${rgb},${al * 0.12})`)
      g.addColorStop(1, `rgba(${rgb},0)`)
      ctx.fillStyle = g
      ctx.fillRect(x - bloom, y - bloom, bloom * 2, bloom * 2)

      const len = size * 7 * tw
      ctx.strokeStyle = `rgba(${rgb},${al * 0.5})`
      ctx.lineWidth = 0.7
      ctx.beginPath()
      ctx.moveTo(x - len, y)
      ctx.lineTo(x + len, y)
      ctx.moveTo(x, y - len)
      ctx.lineTo(x, y + len)
      ctx.stroke()

      ctx.fillStyle = `rgba(255,255,255,${al})`
      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI * 2)
      ctx.fill()
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000

      const startY = h * 0.58 // card bottom here: melting begins
      const endY = h * 0.26 // card bottom here: fully a star
      const fadeSpan = h * 0.35 // further scroll over which the star dissolves

      // ---- Read phase: measure every card before writing any style ----
      const cards = Array.from(document.querySelectorAll<HTMLElement>('main [data-slot="card"]')).filter(
        (el) => !el.parentElement?.closest('[data-slot="card"]'),
      )
      const current = new Set(cards)
      for (const el of tracked) if (!current.has(el)) reset(el)
      tracked = current

      const jobs = cards.map((el) => {
        let s = states.get(el)
        if (!s) {
          const seed = (counter++ * 0.6180339) % 1
          s = { seed, dir: seed < 0.5 ? -1 : 1, lift: 0, sway: 0, e: 0, tint: TINTS[counter % TINTS.length] }
          states.set(el, s)
        }
        const r = el.getBoundingClientRect()
        // Undo our own translate to get the card's real layout position
        const bottom = r.bottom + s.lift
        const cx = r.left + r.width / 2 - s.sway
        return { el, s, bottom, cx, ow: el.offsetWidth, oh: el.offsetHeight }
      })

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      // ---- Write phase ----
      for (const { el, s, bottom, cx, ow, oh } of jobs) {
        const raw = isTyping(el) ? 0 : clamp01((startY - bottom) / (startY - endY))
        const e = smooth(0, 1, raw)
        const de = e - s.e
        s.e = e

        if (e <= 0) {
          if (el.dataset.melting !== undefined) reset(el)
          s.lift = 0
          s.sway = 0
          continue
        }

        // Dreamy float: drift up and to one side, swaying gently over time
        s.lift = e * e * h * 0.04
        s.sway = Math.sin(t * 0.9 + s.seed * 20) * e * 12 + s.dir * e * e * 26
        // Shrink toward a dot, and pull the wide side in faster so the card
        // rounds into an orb rather than a flat ellipse
        const th = oh + (DOT - oh) * e
        let tw = ow + (DOT - ow) * e
        tw += (Math.min(tw, th * 1.15) - tw) * smooth(0.25, 0.8, e)
        const sx = Math.max(tw, 0.01) / Math.max(ow, 1)
        const sy = Math.max(th, 0.01) / Math.max(oh, 1)
        const glow = smooth(0.2, 0.85, e)

        el.dataset.melting = ""
        el.style.setProperty("--melt", e.toFixed(4))
        el.style.setProperty("transform-origin", "50% 100%")
        el.style.setProperty("translate", `${s.sway.toFixed(2)}px ${(-s.lift).toFixed(2)}px`)
        el.style.setProperty("scale", `${sx.toFixed(4)} ${sy.toFixed(4)}`)
        el.style.setProperty("opacity", (1 - smooth(0.72, 1, e)).toFixed(3))
        el.style.setProperty(
          "filter",
          `blur(${(e * 2.5).toFixed(2)}px) saturate(${(1 + e).toFixed(2)}) brightness(${(1 + glow * 0.9).toFixed(2)})`,
        )
        el.style.setProperty("border-radius", `calc(${((1 - e) * 14).toFixed(1)}px + ${(e * 50).toFixed(1)}%)`)
        el.style.setProperty(
          "background-image",
          `radial-gradient(ellipse at 50% 50%, rgba(${s.tint},${(glow * 0.9).toFixed(3)}) 0%, rgba(${s.tint},${(glow * 0.35).toFixed(3)}) 45%, transparent 80%)`,
        )

        // Where the shrinking card is on screen right now
        const vw = ow * sx
        const vh = oh * sy
        const vx = cx + s.sway
        const vy = bottom - s.lift - vh / 2

        // Sparkles crumble off while it melts: more when scrolling fast,
        // a gentle trickle when still, so it never feels frozen
        if (e > 0.08 && e < 0.98) {
          const n = Math.round(Math.abs(de) * 90 + (Math.random() < dt * 5 ? 1 : 0))
          emit(vx, vy, vw, vh, n, s.tint)
        }

        // The star: appears as the orb collapses, then recedes into the sky
        const appear = smooth(0.6, 0.95, e)
        const q = clamp01((endY - bottom) / fadeSpan)
        const sy2 = q > 0 ? endY - s.lift - DOT / 2 - (endY - bottom) * 0.35 : vy
        const size = 1.6 + (1 - q) * 0.9
        drawStar(vx, sy2, appear * (1 - smooth(0.25, 1, q)), size, s.tint, t, s.seed)
      }

      // Sparkles
      sparks = sparks.filter((p) => (p.life -= dt) > 0)
      for (const p of sparks) {
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vx *= 0.985
        const k = p.life / p.max
        const a = Math.sin(k * Math.PI) * 0.9
        ctx.fillStyle = `rgba(${p.rgb},${a.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * (0.5 + k * 0.5), 0, Math.PI * 2)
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
      for (const el of tracked) reset(el)
    }
  }, [])

  return <canvas ref={ref} className="dream-melt" aria-hidden="true" />
}
