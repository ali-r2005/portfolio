"use client"

import { useEffect, useRef } from "react"

/**
 * "Falling asleep" scroll effect: cards dissolve into stars.
 *
 * As a card drifts up past the middle of the screen it slowly recedes (gets
 * smaller, floats, sways like it is breathing). A ragged glowing edge eats the
 * card from the outside in. The dust that breaks off is thermal-coloured and
 * spirals into a beating heart at the card's centre. When the last of the card
 * is gone the heart flares into a newborn star, which then rises slowly, far
 * behind the page, and fades into the night sky.
 *
 * Driven by scroll position, so scrolling back up rebuilds the card.
 */

type CardState = {
  seed: number
  spin: number // swirl direction of the dust, +1 or -1
  k: number // last dissolve progress
  born: number // time the star was born (for the flare), -1 if not yet
  energy: number // dust absorbed by the heart, makes it swell
}

type Dust = {
  x: number // document coordinates, so dust stays put while you scroll
  y: number
  vx: number
  vy: number
  px: number
  py: number
  life: number
  max: number
  r: number
  rgb: string
  owner: HTMLElement
}

// Thermal palette (indigo → violet → magenta → orange → yellow) plus starlight
const HEAT = ["98,84,255", "176,64,255", "255,64,150", "255,138,61", "255,214,90", "255,244,226"]

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** Card position ignoring any transform we applied (offset chain). */
function layoutRect(el: HTMLElement) {
  let x = 0
  let y = 0
  let node: HTMLElement | null = el
  while (node) {
    x += node.offsetLeft
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

export function DreamMelt() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const states = new WeakMap<HTMLElement, CardState>()
    let tracked = new Set<HTMLElement>()
    let dust: Dust[] = []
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

    const PROPS = ["translate", "scale", "rotate", "transform-origin", "mask-image", "-webkit-mask-image", "opacity", "pointer-events", "visibility"]
    const reset = (el: HTMLElement) => {
      for (const p of PROPS) el.style.removeProperty(p)
      delete el.dataset.melting
    }

    const isTyping = (el: HTMLElement) => {
      const a = document.activeElement
      return !!a && el.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)
    }

    const glow = (x: number, y: number, r: number, rgb: string, a: number) => {
      if (a <= 0.003 || r <= 0) return
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, `rgba(${rgb},${a})`)
      g.addColorStop(0.3, `rgba(${rgb},${a * 0.35})`)
      g.addColorStop(1, `rgba(${rgb},0)`)
      ctx.fillStyle = g
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }

    const star = (x: number, y: number, a: number, size: number, spike: number, t: number, seed: number) => {
      if (a <= 0.01) return
      const tw = 0.78 + 0.22 * Math.sin(t * 2.7 + seed * 11) * Math.sin(t * 1.3 + seed * 5)
      const al = a * tw
      glow(x, y, size * 12, "255,214,170", al * 0.5)
      glow(x, y, size * 4, "255,250,240", al * 0.8)
      // Four-point diffraction spikes, slowly turning
      const len = spike * tw
      const rot = t * 0.15 + seed
      ctx.lineWidth = 0.8
      for (let i = 0; i < 4; i++) {
        const ang = rot + (i * Math.PI) / 2
        const g = ctx.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len)
        g.addColorStop(0, `rgba(255,246,230,${al * 0.8})`)
        g.addColorStop(1, "rgba(255,246,230,0)")
        ctx.strokeStyle = g
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len)
        ctx.stroke()
      }
      ctx.fillStyle = `rgba(255,255,255,${Math.min(1, al * 1.2)})`
      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI * 2)
      ctx.fill()
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      const sy = window.scrollY

      const startO = h * 0.56 // heart of the card here: dissolve begins
      const endO = h * 0.26 // heart here: the card is gone, star is born
      const fadeSpan = h * 0.45 // further scroll over which the star fades away

      const cards = Array.from(document.querySelectorAll<HTMLElement>('main [data-slot="card"]')).filter(
        (el) => !el.parentElement?.closest('[data-slot="card"]'),
      )
      const current = new Set(cards)
      for (const el of tracked) if (!current.has(el)) reset(el)
      tracked = current

      // Read every layout box before writing any style
      const jobs = cards.map((el) => {
        let s = states.get(el)
        if (!s) {
          const seed = ((counter++ * 0.618034) % 1) * 10
          s = { seed, spin: counter % 2 ? 1 : -1, k: 0, born: -1, energy: 0 }
          states.set(el, s)
        }
        return { el, s, r: layoutRect(el) }
      })

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = "lighter"

      const hearts = new Map<HTMLElement, { x: number; y: number; k: number }>()

      for (const { el, s, r } of jobs) {
        // The heart sits at the centre of small cards and near the bottom of
        // tall ones, so it stays on screen while the card dissolves.
        const ox = r.w / 2
        const oy = r.h - Math.min(r.h / 2, 140)
        const heartY = r.y + oy - sy // viewport y of the heart, untransformed

        const raw = isTyping(el) ? 0 : clamp01((startO - heartY) / (startO - endO))
        const k = smooth(0, 1, raw)
        const dk = k - s.k
        s.k = k

        if (k <= 0) {
          if (el.dataset.melting !== undefined) reset(el)
          s.born = -1
          s.energy = 0
          continue
        }

        // Breathing recession: shrink, float up, sway
        const scale = 1 - 0.28 * smooth(0, 1, k)
        const lift = k * k * h * 0.035
        const swayX = Math.sin(t * 0.7 + s.seed) * 10 * k
        const rot = Math.sin(t * 0.55 + s.seed * 2) * 1.6 * k // degrees
        const breathe = 1 + Math.sin(t * 1.6 + s.seed) * 0.012 * k

        // Ragged dissolve: an ellipse around the heart that closes in. Big
        // enough at the start to cover the corners, rounding as it shrinks.
        const R0x = Math.max(ox, r.w - ox) * 1.5
        const R0y = Math.max(oy, r.h - oy) * 1.5
        const left = 1 - k
        const ry = left * R0y
        const rx = left * (R0y + (R0x - R0y) * left)

        el.dataset.melting = ""
        el.style.setProperty("transform-origin", `${ox}px ${oy}px`)
        el.style.setProperty("translate", `${swayX.toFixed(2)}px ${(-lift).toFixed(2)}px`)
        el.style.setProperty("scale", (scale * breathe).toFixed(4))
        el.style.setProperty("rotate", `${rot.toFixed(3)}deg`)
        // The hole is not a clean ellipse: it is the union of a core ellipse
        // and six slowly morphing lobes, so the edge looks organic and alive
        const lobes: { x: number; y: number; rx: number; ry: number }[] = [{ x: ox, y: oy, rx, ry }]
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 + s.seed + t * 0.12 * s.spin
          const f = 0.58 * (1 + 0.22 * Math.sin(t * 0.9 + i * 1.7 + s.seed))
          lobes.push({ x: ox + Math.cos(a) * rx * 0.42, y: oy + Math.sin(a) * ry * 0.42, rx: rx * f, ry: ry * f })
        }
        const mask = lobes
          .map((L) => `radial-gradient(ellipse ${Math.max(L.rx, 0.01).toFixed(1)}px ${Math.max(L.ry, 0.01).toFixed(1)}px at ${L.x.toFixed(1)}px ${L.y.toFixed(1)}px, #000 0%, #000 80%, transparent 100%)`)
          .join(", ")
        el.style.setProperty("mask-image", mask)
        el.style.setProperty("-webkit-mask-image", mask)
        el.style.setProperty("pointer-events", k > 0.6 ? "none" : "auto")
        el.style.setProperty("visibility", k >= 0.999 ? "hidden" : "visible")

        // Screen-space mapping of the transformed card
        const sc = scale * breathe
        const th = (rot * Math.PI) / 180
        const cos = Math.cos(th)
        const sin = Math.sin(th)
        const Hx = r.x + ox + swayX
        const Hy = r.y + oy - lift - sy
        const toScreen = (lx: number, ly: number) => {
          const dx = (lx - ox) * sc
          const dy = (ly - oy) * sc
          return [Hx + cos * dx - sin * dy, Hy + sin * dx + cos * dy] as const
        }
        hearts.set(el, { x: Hx, y: Hy + sy, k })

        // Points on the outline of the lobe union (in card coordinates)
        const edgePoint = (li: number, a: number) => {
          const L = lobes[li]
          const x = L.x + Math.cos(a) * L.rx * 0.9
          const y = L.y + Math.sin(a) * L.ry * 0.9
          if (x < 0 || x > r.w || y < 0 || y > r.h) return null // only where the card is
          for (let j = 0; j < lobes.length; j++) {
            if (j === li) continue
            const M = lobes[j]
            const nx = (x - M.x) / (M.rx * 0.9 || 1)
            const ny = (y - M.y) / (M.ry * 0.9 || 1)
            if (nx * nx + ny * ny < 1) return null // buried inside the blob
          }
          return [x, y] as const
        }

        if (k < 0.995) {
          // Burning edge: a sparkling, flickering line of embers
          const rimA = Math.sin(Math.PI * Math.min(1, k * 1.25))
          for (let li = 0; li < lobes.length; li++) {
            for (let i = 0; i < 56; i++) {
              const a = (i / 56) * Math.PI * 2
              const pt = edgePoint(li, a)
              if (!pt) continue
              const [x, y] = toScreen(pt[0], pt[1])
              if (y < -10 || y > h + 10) continue
              const flick = 0.55 + 0.45 * Math.sin(t * 9 + i * 2.3 + li * 1.1 + s.seed)
              const rgb = HEAT[(i + li) % 5]
              ctx.fillStyle = `rgba(${rgb},${(rimA * 0.1 * flick).toFixed(3)})`
              ctx.beginPath()
              ctx.arc(x, y, 6 * sc, 0, Math.PI * 2)
              ctx.fill()
              ctx.fillStyle = `rgba(255,226,180,${(rimA * 0.75 * flick).toFixed(3)})`
              ctx.beginPath()
              ctx.arc(x, y, 1.1, 0, Math.PI * 2)
              ctx.fill()
            }
          }

          // Dust breaks off the edge: a burst when scrolling, a trickle at rest
          const perimeter = Math.PI * (rx + ry)
          let n = Math.max(0, dk) * perimeter * 1.1 + (k > 0.03 ? 1.2 * dt * 60 * 0.25 : 0)
          let tries = 0
          while (n > 0 && dust.length < 1400 && tries++ < 400) {
            if (n < 1 && Math.random() > n) break
            const pt = edgePoint(Math.floor(Math.random() * lobes.length), Math.random() * Math.PI * 2)
            if (!pt) continue
            n -= 1
            const [x, y] = toScreen(pt[0], pt[1])
            const tx = -(y - Hy)
            const ty = x - Hx
            const tl = Math.hypot(tx, ty) || 1
            const sp = 30 + Math.random() * 70
            const max = 1.4 + Math.random() * 1.6
            dust.push({
              x,
              y: y + sy,
              px: x,
              py: y + sy,
              vx: (tx / tl) * sp * s.spin + (Math.random() - 0.5) * 30,
              vy: (ty / tl) * sp * s.spin - 20 - Math.random() * 30,
              life: max,
              max,
              r: 0.5 + Math.random() * 1.3,
              rgb: HEAT[Math.floor(Math.random() * HEAT.length)],
              owner: el,
            })
          }
        }

        // The heart: beats, swells as dust pours in
        s.energy *= Math.exp(-dt * 1.5)
        const beat = 1 + 0.18 * Math.pow(Math.max(0, Math.sin(t * 4.2 + s.seed)), 6)
        if (k < 1) {
          const heartA = smooth(0.02, 0.35, k)
          const core = (1.2 + 2.2 * k + s.energy * 0.8) * beat
          glow(Hx, Hy, core * 10, "255,120,90", heartA * 0.35)
          glow(Hx, Hy, core * 4, "255,214,170", heartA * 0.7)
          ctx.fillStyle = `rgba(255,250,240,${heartA})`
          ctx.beginPath()
          ctx.arc(Hx, Hy, core * 0.6, 0, Math.PI * 2)
          ctx.fill()
        }

        // Birth of the star
        if (k >= 0.985 && dk >= 0 && s.born < 0) s.born = t
        if (k < 0.95) s.born = -1

        if (k >= 0.985) {
          const q = clamp01((endO - heartY) / fadeSpan)
          // Rises much slower than the page: it is far away now
          const starY = endO - lift - (endO - heartY) * 0.28
          const fade = 1 - smooth(0.35, 1, q)
          star(Hx, starY, fade, 1.9 - q * 0.9, 16 - q * 11, t, s.seed)

          if (s.born >= 0) {
            const age = t - s.born
            if (age < 1.1) {
              const f = 1 - age / 1.1
              // Expanding shock ring
              ctx.strokeStyle = `rgba(255,214,170,${0.55 * f * f})`
              ctx.lineWidth = 1.2
              ctx.beginPath()
              ctx.arc(Hx, starY, 6 + age * 90, 0, Math.PI * 2)
              ctx.stroke()
              // Anamorphic flare
              const fl = 40 + 260 * Math.sqrt(age / 1.1)
              const g = ctx.createLinearGradient(Hx - fl, starY, Hx + fl, starY)
              g.addColorStop(0, "rgba(160,120,255,0)")
              g.addColorStop(0.5, `rgba(255,236,220,${0.8 * f})`)
              g.addColorStop(1, "rgba(160,120,255,0)")
              ctx.fillStyle = g
              ctx.fillRect(Hx - fl, starY - 0.8, fl * 2, 1.6)
              glow(Hx, starY, 30 * f + 8, "255,200,150", 0.6 * f)
            }
          }
        }
      }

      // Dust: spirals into its card's heart, leaving short glowing streaks
      const alive: Dust[] = []
      for (const d of dust) {
        d.life -= dt
        if (d.life <= 0) continue
        const heart = hearts.get(d.owner)
        if (heart && heart.k < 1) {
          const dx = heart.x - d.x
          const dy = heart.y - d.y
          const dist = Math.hypot(dx, dy) || 1
          if (dist < 5) {
            const s = states.get(d.owner)
            if (s) s.energy = Math.min(4, s.energy + 0.06)
            continue
          }
          const pull = 160 + 900 / Math.max(dist, 30)
          d.vx += (dx / dist) * pull * dt
          d.vy += (dy / dist) * pull * dt
        } else {
          d.vy -= 25 * dt // no heart left: drift up like embers
        }
        d.vx *= 0.975
        d.vy *= 0.975
        d.px = d.x
        d.py = d.y
        d.x += d.vx * dt
        d.y += d.vy * dt
        alive.push(d)

        const kLife = d.life / d.max
        const a = Math.sin(Math.PI * kLife) * 0.95
        const y = d.y - sy
        const py = d.py - sy
        if (y < -20 || y > h + 20) continue
        ctx.strokeStyle = `rgba(${d.rgb},${a * 0.6})`
        ctx.lineWidth = d.r
        ctx.lineCap = "round"
        ctx.beginPath()
        ctx.moveTo(d.px - d.vx * 0.04, py - d.vy * 0.04)
        ctx.lineTo(d.x, y)
        ctx.stroke()
        ctx.fillStyle = `rgba(${d.rgb},${a})`
        ctx.beginPath()
        ctx.arc(d.x, y, d.r * 0.7, 0, Math.PI * 2)
        ctx.fill()
      }
      dust = alive

      ctx.globalCompositeOperation = "source-over"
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
