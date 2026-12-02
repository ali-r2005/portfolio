"use client"

import { useEffect, useRef, useState } from "react"
import { ThermalVideo } from "./thermal-video"
import "./dream.css"

/**
 * A thermal-camera crowd: blurred, heat-coloured people walking through a
 * curved tunnel. Scrolling walks you forward through the tunnel and makes the
 * crowd stride faster. As --depth goes 0 → 1 the palette moves from violet /
 * red night to a warm dawn, and the people turn into dark shadows.
 *
 * Everything is drawn on a small canvas that CSS stretches to full screen, so
 * the softness of the image comes for free and the cost stays tiny.
 */

type RGB = [number, number, number]

const hex = (h: string): RGB => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
]
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]
const rgba = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const frac = (v: number) => v - Math.floor(v)

// [night, dawn]
const PAL = {
  wallTop: [hex("#e0204a"), hex("#ff9a2a")],
  wallMid: [hex("#8a1fc8"), hex("#ff4f7a")],
  wallLow: [hex("#6a14d8"), hex("#ffb347")],
  floorFar: [hex("#5a10e8"), hex("#ffc04a")],
  floorNear: [hex("#3a00c8"), hex("#ff5a3a")],
  rib: [hex("#ff9a1f"), hex("#fff3a0")],
  core: [hex("#ffd21a"), hex("#2a0a6a")],
  mid: [hex("#ff7a1a"), hex("#5a1aa8")],
  edge: [hex("#ff2a3a"), hex("#9a2fd0")],
} as const

const palette = (d: number) => ({
  wallTop: mix(PAL.wallTop[0], PAL.wallTop[1], d),
  wallMid: mix(PAL.wallMid[0], PAL.wallMid[1], d),
  wallLow: mix(PAL.wallLow[0], PAL.wallLow[1], d),
  floorFar: mix(PAL.floorFar[0], PAL.floorFar[1], d),
  floorNear: mix(PAL.floorNear[0], PAL.floorNear[1], d),
  rib: mix(PAL.rib[0], PAL.rib[1], d),
  core: mix(PAL.core[0], PAL.core[1], d),
  mid: mix(PAL.mid[0], PAL.mid[1], d),
  edge: mix(PAL.edge[0], PAL.edge[1], d),
})

type Person = {
  z: number // 0 = far, 1 = near
  dir: 1 | -1
  speed: number // screen widths per second
  pos: number // position along the walkway, in screen widths
  bag: boolean
  wide: number // build: shoulder width factor
  coat: number // coat length below the hips, as a fraction of height
  tall: number // height factor
}

const MAX_PEOPLE = 24

function makePeople(): Person[] {
  return Array.from({ length: MAX_PEOPLE }, (_, i) => ({
    // Skewed toward the distance so the crowd has depth, with a few big ones close up.
    z: 0.08 + 0.92 * Math.pow(frac(i * 0.618), 1.6),
    dir: (i * 7) % 5 < 3 ? 1 : -1,
    speed: 0.03 + 0.09 * frac(i * 0.37 + 0.2),
    pos: frac(i * 0.571) * 1.5,
    bag: i % 3 === 0,
    wide: 0.85 + 0.4 * frac(i * 0.43 + 0.1),
    coat: 0.04 + 0.2 * frac(i * 0.29 + 0.5),
    tall: 0.9 + 0.22 * frac(i * 0.77),
  }))
}

export function DreamBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // True once real footage (public/dream/crowd.mp4) is playing; the drawn
  // scene below is only the fallback until then.
  const [videoReady, setVideoReady] = useState(false)

  useEffect(() => {
    if (videoReady) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const root = document.documentElement
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const people = makePeople()

    let W = 2
    let H = 2
    let count = MAX_PEOPLE
    let raf = 0
    let last = performance.now()
    let depth = 0
    let forward = 0.3
    let lastY = window.scrollY
    let vel = 0

    const resize = () => {
      const small = window.innerWidth < 768
      const sc = small ? 0.3 : 0.34
      W = Math.max(2, Math.ceil(window.innerWidth * sc))
      H = Math.max(2, Math.ceil(window.innerHeight * sc))
      canvas.width = W
      canvas.height = H
      count = small ? 11 : MAX_PEOPLE
    }

    function drawBody(
      p: Person,
      x: number,
      yFoot: number,
      h: number,
      walk: number,
      fill: CanvasGradient,
      pal: ReturnType<typeof palette>,
      alpha: number,
      ghost = false,
    ) {
      const hipY = yFoot - h * 0.5
      const shY = yFoot - h * 0.82
      const hemY = hipY + h * p.coat
      const headY = yFoot - h * 0.93
      const sw = h * 0.125 * p.wide // half shoulder width
      const passes: { grow: number; a: number; style: string | CanvasGradient }[] = [
        { grow: 1.9, a: 0.24, style: rgba(pal.edge) },
        { grow: 1.35, a: 0.5, style: rgba(pal.mid) },
        { grow: 1, a: 1, style: fill },
      ]

      ctx!.lineCap = "round"
      ctx!.lineJoin = "round"

      // Trailing ghosts only need the mid glow pass.
      for (const pass of ghost ? [passes[1]] : passes) {
        const gr = pass.grow
        ctx!.globalAlpha = alpha * pass.a
        ctx!.strokeStyle = pass.style
        ctx!.fillStyle = pass.style

        // legs (thick trousers), swinging under the coat
        ctx!.lineWidth = h * 0.105 * p.wide * gr
        for (let k = 0; k < 2; k++) {
          const ang = Math.sin(walk + k * Math.PI) * 0.26
          const hx = x + (k ? 1 : -1) * h * 0.04
          ctx!.beginPath()
          ctx!.moveTo(hx, hemY - h * 0.02)
          ctx!.lineTo(hx + Math.sin(ang) * h * 0.46, hemY - h * 0.02 + Math.cos(ang) * (yFoot - hemY + h * 0.02))
          ctx!.stroke()
        }

        // arms: short swing close to the body
        ctx!.lineWidth = h * 0.07 * gr
        for (let k = 0; k < 2; k++) {
          const ang = Math.sin(walk + k * Math.PI + Math.PI) * 0.3
          const sx = x + (k ? 1 : -1) * sw * 0.95
          ctx!.beginPath()
          ctx!.moveTo(sx, shY + h * 0.05)
          ctx!.lineTo(sx + Math.sin(ang) * h * 0.3, shY + h * 0.05 + Math.cos(ang) * h * 0.32)
          ctx!.stroke()
        }

        // coat: shoulders flare slightly to the hem
        ctx!.beginPath()
        ctx!.moveTo(x - sw * gr, shY + h * 0.03)
        ctx!.quadraticCurveTo(x, shY - h * 0.035 * gr, x + sw * gr, shY + h * 0.03)
        ctx!.lineTo(x + sw * 1.12 * gr, hemY)
        ctx!.quadraticCurveTo(x, hemY + h * 0.03 * gr, x - sw * 1.12 * gr, hemY)
        ctx!.closePath()
        ctx!.fill()

        // backpack
        if (p.bag) {
          ctx!.beginPath()
          ctx!.ellipse(x - p.dir * sw * 1.05, (shY + hipY) / 2, h * 0.075 * gr, h * 0.13 * gr, 0, 0, Math.PI * 2)
          ctx!.fill()
        }

        // head
        ctx!.beginPath()
        ctx!.ellipse(x + p.dir * h * 0.01, headY, h * 0.062 * gr, h * 0.075 * gr, 0, 0, Math.PI * 2)
        ctx!.fill()
      }
      ctx!.globalAlpha = 1
    }

    const frame = (now: number) => {
      const dt = reduceMotion ? 0 : Math.min(0.05, (now - last) / 1000)
      last = now

      // Scroll → depth (eased) and scroll speed.
      const max = root.scrollHeight - window.innerHeight
      const target = max > 0 ? clamp01(window.scrollY / max) : 0
      depth += (target - depth) * (reduceMotion ? 1 : 1 - Math.exp(-dt * 5))
      const dS = reduceMotion ? 0 : Math.abs(window.scrollY - lastY)
      lastY = window.scrollY
      vel += (dS - vel) * 0.25
      root.style.setProperty("--depth", depth.toFixed(4))

      // Scrolling walks you forward through the tunnel.
      forward += dt * 0.03 + (dS / window.innerHeight) * 0.35

      const pal = palette(depth)
      const cx = W / 2
      const horizon = H * 0.6
      const sc = W / 960

      // ----- wall -----
      let g = ctx.createLinearGradient(0, 0, 0, horizon)
      g.addColorStop(0, rgba(pal.wallTop))
      g.addColorStop(0.55, rgba(pal.wallMid))
      g.addColorStop(1, rgba(pal.wallLow))
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, horizon + 1)

      const glow = ctx.createRadialGradient(cx, horizon * 0.62, 0, cx, horizon * 0.62, W * 0.5)
      glow.addColorStop(0, "rgba(120,40,255,0.45)")
      glow.addColorStop(1, "rgba(120,40,255,0)")
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, W, horizon)

      // ----- floor -----
      g = ctx.createLinearGradient(0, horizon, 0, H)
      g.addColorStop(0, rgba(pal.floorFar))
      g.addColorStop(1, rgba(pal.floorNear))
      ctx.fillStyle = g
      ctx.fillRect(0, horizon, W, H - horizon)

      // ----- tunnel ribs (flow outward as you move forward) -----
      ctx.lineWidth = Math.max(1.5, 3 * sc)
      const ribs = 8
      for (const side of [-1, 1]) {
        for (let k = 0; k < ribs; k++) {
          const u = frac(k / ribs + forward)
          const e = Math.pow(u, 1.8)
          const a = clamp01(u * 8) * 0.9
          ctx.strokeStyle = rgba(pal.rib, a)
          ctx.beginPath()
          ctx.moveTo(cx + side * e * W * 1.4, -4)
          ctx.quadraticCurveTo(cx + side * e * W * 1.6, horizon * 0.5, cx + side * e * W * 1.1, horizon)
          ctx.stroke()
        }
      }
      ctx.strokeStyle = rgba(pal.rib, 0.9)
      ctx.beginPath()
      ctx.moveTo(cx, 0)
      ctx.lineTo(cx, horizon)
      ctx.stroke()

      // horizon line
      ctx.beginPath()
      ctx.moveTo(0, horizon)
      ctx.lineTo(W, horizon)
      ctx.stroke()

      // floor: lines to the vanishing point, plus rows rushing toward you
      ctx.lineWidth = Math.max(1, 1.1 * sc)
      ctx.strokeStyle = rgba(pal.rib, 0.35)
      for (let i = -7; i <= 7; i++) {
        ctx.beginPath()
        ctx.moveTo(cx, horizon)
        ctx.lineTo(cx + i * W * 0.22, H)
        ctx.stroke()
      }
      const rows = 9
      for (let k = 0; k < rows; k++) {
        const v = frac(k / rows + forward * 2)
        const y = horizon + (H - horizon) * Math.pow(v, 2.2)
        ctx.strokeStyle = rgba(pal.rib, 0.15 + 0.4 * v)
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(W, y)
        ctx.stroke()
      }

      // ----- the crowd (far to near) -----
      const visible = people.slice(0, count).sort((a, b) => a.z - b.z)
      for (const p of visible) {
        p.pos += p.dir * (p.speed * dt + (dS / window.innerWidth) * (0.25 + 0.75 * p.z) * 0.8)

        const x = (((p.pos % 1.5) + 1.5) % 1.5 - 0.25) * W
        const h = H * (0.1 + 0.52 * p.z) * p.tall
        const yFoot = horizon + (H * 0.99 - horizon) * Math.pow(p.z, 1.1)
        const walk = ((p.pos * W) / (h * 0.5)) * Math.PI
        const smear = h * (0.16 + 0.7 * clamp01(vel / 40)) + p.speed * W * 0.1

        // soft floor shadow
        ctx.globalAlpha = 0.3
        ctx.fillStyle = "rgb(20,0,60)"
        ctx.beginPath()
        ctx.ellipse(x, yFoot, h * 0.2, h * 0.03, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1

        const fill = ctx.createLinearGradient(0, yFoot - h, 0, yFoot)
        fill.addColorStop(0, rgba(pal.core))
        fill.addColorStop(0.55, rgba(pal.mid))
        fill.addColorStop(1, rgba(pal.edge))

        const a = 0.55 + 0.45 * p.z
        // motion smear: ghost copies trailing behind
        for (let s = 5; s >= 0; s--) {
          const off = -p.dir * (smear * s) / 5
          drawBody(p, x + off, yFoot, h, walk, fill, pal, s === 0 ? a : a * 0.3 * (1 - s / 5), s !== 0)
        }
      }

      if (!reduceMotion) raf = requestAnimationFrame(frame)
    }

    const redraw = () => frame(performance.now())

    resize()
    if (reduceMotion) {
      redraw()
      window.addEventListener("scroll", redraw, { passive: true })
    } else {
      raf = requestAnimationFrame(frame)
    }
    const onResize = () => {
      resize()
      if (reduceMotion) redraw()
    }
    window.addEventListener("resize", onResize)

    return () => {
      window.removeEventListener("resize", onResize)
      window.removeEventListener("scroll", redraw)
      if (raf) cancelAnimationFrame(raf)
      root.style.removeProperty("--depth")
    }
  }, [videoReady])

  return (
    <>
      <div className="dream-bg" aria-hidden="true">
        <canvas ref={canvasRef} className="dream-canvas" style={{ display: videoReady ? "none" : undefined }} />
        <ThermalVideo onReady={() => setVideoReady(true)} />
        <div className="dream-scan" />
        <div className="dream-scrim" />
        <div className="dream-vignette" />
      </div>

      {/* Film grain sits above all content */}
      <div className="dream-grain" aria-hidden="true" />
    </>
  )
}
