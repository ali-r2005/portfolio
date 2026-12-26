"use client"

import { useEffect, useRef } from "react"
import { dream } from "./dream-store"

/**
 * Two real photographed hands and a real NASA moon, recoloured thermal-camera
 * style in WebGL (brightness → indigo/violet/magenta/orange/yellow), drawn over
 * a transparent canvas so the sky layers show through. Scroll (`--depth`)
 * brings the hands together around the moon and warms everything toward dawn.
 *
 * Photos: Unsplash (free licence), moon by NASA via Unsplash.
 *
 * The moon's shadow glides into a new phase for each home section, like a
 * time-lapse of the sky, through
 * one lunar month: crescent, first quarter, gibbous, full, gibbous, last
 * quarter, and the waning crescent that rises just before dawn.
 */

// Phase angle of the sunlight: 0 = full, ±π = new. Positive = waxing.
const HERO_PHASE = 2.35
const PHASE_STOPS: [string, number][] = [
  ["about", Math.PI / 2], // first quarter
  ["work", 0.85], // waxing gibbous
  ["stack", 0], // full moon
  ["experience", -0.85], // waning gibbous
  ["writing", -Math.PI / 2], // last quarter
  ["contact", -2.35], // waning crescent, rising before dawn
]
// Moon quad height in layout units (the disc is a quarter of it); the hands
// step back by however much the moon grows past the original 0.26
const MOON_SIZE = 0.32
const MOON_GROW = (MOON_SIZE - 0.26) / 4

// Spring that carries the phase between sections (rad/s², 1/s): eases in,
// glides, settles in about a second and a half
const PHASE_STIFFNESS = 9
const PHASE_DAMPING = 6

const VERT = `
attribute vec2 aPos;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uRot;
uniform float uFlip;
varying vec2 vUv;
void main() {
  vec2 p = aPos * uHalf * vec2(uFlip, 1.0);
  float c = cos(uRot), s = sin(uRot);
  p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + uCenter;
  vec2 clip = p / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  vUv = aPos * 0.5 + 0.5;
}`

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform sampler2D uTex;
uniform float uDepth;
uniform float uGain;
uniform float uOpacity;
uniform float uMoon;
uniform vec2 uTexSize;
uniform vec4 uEdge; // fade widths: left, right, top, bottom
uniform float uPhase; // moon phase angle, see PHASE_STOPS

vec3 ramp(float t, float d) {
  vec3 c0 = vec3(0.03, 0.0, 0.2);
  vec3 c1 = mix(vec3(0.22, 0.10, 0.95), vec3(0.50, 0.14, 0.60), d);
  vec3 c2 = mix(vec3(0.62, 0.20, 1.00), vec3(0.88, 0.24, 0.50), d);
  vec3 c3 = mix(vec3(1.00, 0.20, 0.56), vec3(1.00, 0.45, 0.30), d);
  vec3 c4 = mix(vec3(1.00, 0.58, 0.14), vec3(1.00, 0.70, 0.25), d);
  vec3 c5 = mix(vec3(1.00, 0.92, 0.30), vec3(1.00, 0.95, 0.60), d);
  if (t < 0.2) return mix(c0, c1, t / 0.2);
  if (t < 0.4) return mix(c1, c2, (t - 0.2) / 0.2);
  if (t < 0.6) return mix(c2, c3, (t - 0.4) / 0.2);
  if (t < 0.8) return mix(c3, c4, (t - 0.6) / 0.2);
  return mix(c4, c5, (t - 0.8) / 0.2);
}

void main() {
  vec2 uv = vUv;
  float d = 0.0;

  if (uMoon > 0.5) {
    // NASA moon photo used as the surface. It is only lit on its lower half,
    // so the disc is folded onto that half (skipping the shadowed band by its
    // terminator) and every phase gets a real cratered surface.
    vec2 q = (vUv - 0.5) * 4.0; // 1.0 = moon radius
    d = length(q);
    float ys = 0.3 + 0.7 * abs(q.y);
    float xs = q.x * sqrt(max(1.0 - ys * ys, 0.0)) / max(sqrt(max(1.0 - q.y * q.y, 0.0)), 0.001);
    uv = (vec2(452.0, 118.0) + vec2(xs, ys) * 380.0) / uTexSize;
  }

  vec3 col = texture2D(uTex, clamp(uv, 0.0, 1.0)).rgb;
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  float lum = 0.5 * dot(col, vec3(0.299, 0.587, 0.114)) + 0.5 * max(col.r, max(col.g, col.b));
  float l = pow(clamp(lum * uGain, 0.0, 1.0), 0.85);

  float a = smoothstep(0.02, 0.16, lum) * inside;
  a *= smoothstep(0.0, max(uEdge.x, 0.001), vUv.x) * smoothstep(0.0, max(uEdge.y, 0.001), 1.0 - vUv.x);
  a *= smoothstep(0.0, max(uEdge.z, 0.001), vUv.y) * smoothstep(0.0, max(uEdge.w, 0.001), 1.0 - vUv.y);
  vec3 rgb = ramp(l, uDepth);

  if (uMoon > 0.5) {
    vec2 q = (vUv - 0.5) * 4.0;
    float outer = 1.0 - smoothstep(0.975, 1.0, d);
    // Phase: sunlight on a sphere, terminator softened a touch
    vec3 n = vec3(q, sqrt(max(1.0 - d * d, 0.0)));
    vec3 sun = vec3(0.0, sin(uPhase), cos(uPhase));
    // Crater rims catch the light first, so the terminator is ragged, not a clean line
    float lit = outer * smoothstep(-0.05, 0.1, dot(n, sun) + (lum - 0.45) * 0.09);
    float full = 0.5 + 0.5 * cos(uPhase); // lit fraction of the disc
    float tone = clamp(lum * uGain * (0.8 + 0.3 * smoothstep(0.6, 1.0, d)), 0.0, 1.0);
    vec3 mc = ramp(mix(0.62, 1.0, tone), uDepth);
    // Earthshine: the dark side stays faintly visible, craters and all
    float ghost = outer * (1.0 - lit) * (0.06 + 0.05 * lum);
    // Glow reaches exactly zero inside the quad (d = 2 at its edge), so the
    // square the moon is drawn on never shows
    float halo = exp(-max(d - 0.95, 0.0) / 0.38) * (1.0 - smoothstep(1.2, 1.9, d))
      * (1.0 - lit) * mix(0.42, 0.55, 1.0 - outer) * (0.75 + 0.5 * full);
    vec3 gc = mix(vec3(0.30, 0.22, 0.90), vec3(0.95, 0.55, 0.30), uDepth) * (0.6 + lum);
    vec3 hc = mix(vec3(0.62, 0.24, 1.0), vec3(1.0, 0.62, 0.22), uDepth);
    vec3 outc = mc * lit + gc * ghost + hc * halo;
    float oa = clamp(lit + ghost + halo, 0.0, 1.0);
    gl_FragColor = vec4(outc * uOpacity, oa * uOpacity);
    return;
  }

  gl_FragColor = vec4(rgb * a * uOpacity, a * uOpacity);
}`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn("[thermal-hands] shader error:", gl.getShaderInfoLog(sh))
    return null
  }
  return sh
}

type Layer = { src: string; tex: WebGLTexture | null; w: number; h: number; ready: boolean }

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export function ThermalHands() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true })
    if (!gl) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    const prog = gl.createProgram()
    if (!vs || !fs || !prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "aPos")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    const U = (n: string) => gl.getUniformLocation(prog, n)
    const uRes = U("uRes"), uCenter = U("uCenter"), uHalf = U("uHalf"), uRot = U("uRot"), uFlip = U("uFlip")
    const uDepth = U("uDepth"), uGain = U("uGain"), uOpacity = U("uOpacity"), uMoon = U("uMoon"), uTexSize = U("uTexSize"), uEdge = U("uEdge")
    const uPhase = U("uPhase")
    gl.uniform1i(U("uTex"), 0)

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    const layers: Record<"moon" | "top" | "bottom", Layer> = {
      moon: { src: "/dream/moon.jpg", tex: null, w: 900, h: 600, ready: false },
      top: { src: "/dream/hand-top.jpg", tex: null, w: 800, h: 1200, ready: false },
      bottom: { src: "/dream/hand-bottom.jpg", tex: null, w: 1000, h: 1500, ready: false },
    }

    let raf = 0
    let alive = true
    let ready = false
    let vel = 0

    // Which phase the moon shows, and how fast its shadow is moving
    let stops: { top: number; phase: number }[] = []
    const measure = () => {
      stops = PHASE_STOPS.flatMap(([id, phase]) => {
        const el = document.getElementById(id)
        return el ? [{ top: el.getBoundingClientRect().top + window.scrollY, phase }] : []
      })
    }
    let shown = HERO_PHASE
    let phaseVel = 0
    let lastNow = 0

    const draw = (now: number) => {
      const w = canvas.width
      const h = canvas.height
      const dpr = w / window.innerWidth
      const vw = window.innerWidth
      const vh = window.innerHeight
      const u = Math.min(vh, vw * 1.5) // layout unit, so phones keep the composition

      const depth = clamp01(dream.depth)
      const t = reduceMotion ? 0 : now / 1000
      vel += ((reduceMotion ? 0 : Math.abs(dream.velocity)) - vel) * 0.2
      const wobble = Math.min(vel, 40) * 0.0016

      gl.viewport(0, 0, w, h)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uRes, w, h)
      gl.uniform1f(uDepth, depth)

      // Phase for the section in the middle of the screen
      const probe = dream.scroll + vh * 0.5
      let target = HERO_PHASE
      for (const st of stops) if (probe >= st.top) target = st.phase
      // The shadow glides toward the target phase on a spring
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0
      lastNow = now
      if (reduceMotion) {
        shown = target
        phaseVel = 0
      } else {
        phaseVel += (PHASE_STIFFNESS * (target - shown) - PHASE_DAMPING * phaseVel) * dt
        shown += phaseVel * dt
        if (Math.abs(target - shown) < 0.0005 && Math.abs(phaseVel) < 0.001) {
          shown = target
          phaseVel = 0
        }
      }

      const place = (
        l: Layer,
        cx: number,
        cy: number,
        height: number, // on-screen height of the quad in layout units
        rot: number,
        flip: number,
        gain: number,
        opacity: number,
        moon: boolean,
        edge: [number, number, number, number] = [0, 0, 0, 0],
      ) => {
        if (!l.ready || !l.tex) return
        const hh = height * u * dpr
        const hw = moon ? hh : hh * (l.w / l.h)
        gl.bindTexture(gl.TEXTURE_2D, l.tex)
        gl.uniform2f(uCenter, cx * dpr, cy * dpr)
        gl.uniform2f(uHalf, hw / 2, hh / 2)
        gl.uniform1f(uRot, rot)
        gl.uniform1f(uFlip, flip)
        gl.uniform1f(uGain, gain)
        gl.uniform1f(uOpacity, opacity)
        gl.uniform1f(uMoon, moon ? 1 : 0)
        gl.uniform2f(uTexSize, l.w, l.h)
        gl.uniform4f(uEdge, edge[0], edge[1], edge[2], edge[3])
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }

      /**
       * Place a photo so that one point of it (anchor, in image pixels) lands
       * on a screen point. Used to put the fingertips exactly where we want.
       */
      const placeAt = (
        l: Layer,
        anchor: [number, number],
        target: [number, number],
        height: number,
        rot: number,
        flip: number,
        gain: number,
        edge: [number, number, number, number],
      ) => {
        const k = (height * u) / l.h
        const rx = (anchor[0] - l.w / 2) * flip * k
        const ry = (anchor[1] - l.h / 2) * k
        const c = Math.cos(rot)
        const s = Math.sin(rot)
        place(l, target[0] - (c * rx - s * ry), target[1] - (s * rx + c * ry), height, rot, flip, gain, 1, false, edge)
      }

      const cx = vw / 2
      const cy = vh / 2

      // The hands start almost touching around the moon and drift apart,
      // mostly toward the end of the page. The moon stays where it is.
      const sep = Math.pow(depth, 1.6) * 0.42 * u
      const bobA = Math.sin(t * 0.7) * 0.008 * u
      const bobB = Math.sin(t * 0.55 + 1.7) * 0.009 * u

      // Moon: small real moon in its current phase (waxing lit lower left)
      gl.uniform1f(uPhase, shown)
      place(
        layers.moon,
        cx,
        cy + Math.sin(t * 0.9) * u * 0.004,
        MOON_SIZE,
        0.8 + Math.sin(t * 0.4) * 0.03,
        1,
        1.35,
        1,
        true,
      )

      // Top hand: arm from the upper left, back of the hand, fingers hanging down
      placeAt(
        layers.top,
        [170, 550],
        [cx + 0.05 * u - sep * 0.8 + bobA * 0.6, cy - (0.085 + MOON_GROW) * u - sep * 0.6 + bobA],
        0.96,
        1.43 + wobble - depth * 0.15,
        -1,
        1.25,
        [0, 0.22, 0, 0.2],
      )

      // Bottom hand: arm from the lower right, palm up, fingers reaching for the moon
      placeAt(
        layers.bottom,
        [680, 640],
        [cx - 0.05 * u + sep * 0.75 - bobB * 0.5, cy + (0.15 + MOON_GROW) * u + sep * 0.65 - bobB],
        0.84,
        0.62 - wobble - depth * 0.15,
        -1,
        1.05,
        [0.3, 0, 0, 0.12],
      )
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2)
      canvas.width = Math.ceil(window.innerWidth * dpr)
      canvas.height = Math.ceil(window.innerHeight * dpr)
      if (ready) draw(performance.now())
    }

    const loop = (now: number) => {
      if (!alive) return
      draw(now)
      raf = requestAnimationFrame(loop)
    }

    const onReady = () => {
      if (ready) return
      ready = true
      canvas.style.opacity = "1"
      if (reduceMotion) {
        draw(performance.now())
      } else {
        raf = requestAnimationFrame(loop)
      }
    }

    // Load the photos into textures
    ;(Object.keys(layers) as (keyof typeof layers)[]).forEach((k) => {
      const l = layers[k]
      const img = new Image()
      img.onload = () => {
        if (!alive) return
        const tex = gl.createTexture()
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        l.tex = tex
        l.w = img.naturalWidth
        l.h = img.naturalHeight
        l.ready = true
        if (layers.moon.ready && layers.top.ready && layers.bottom.ready) onReady()
      }
      img.src = l.src
    })

    const onScroll = () => {
      if (reduceMotion && ready) draw(performance.now())
    }

    resize()
    measure()
    // Section offsets move when the album shelf sizes itself or fonts load
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    window.addEventListener("resize", resize)
    window.addEventListener("scroll", onScroll, { passive: true })

    return () => {
      alive = false
      ro.disconnect()
      window.removeEventListener("resize", resize)
      window.removeEventListener("scroll", onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={canvasRef} className="dream-hands" style={{ opacity: 0 }} />
}
