"use client"

import { useEffect, useRef } from "react"

/**
 * Real footage, thermal-camera style.
 *
 * Plays /dream/crowd.mp4 (muted, looping) and recolours every frame in WebGL:
 * brightness is mapped onto an indigo → violet → red → orange → yellow
 * gradient, with a horizontal smear for long-exposure motion blur. Scrolling
 * speeds the footage up and smears it more; reaching the bottom of the page
 * warms the palette to dawn.
 *
 * If the file is missing or WebGL is unavailable it simply never reports
 * "ready", and the parent keeps showing its drawn fallback scene.
 */

const VIDEO_SRC = "/dream/crowd.mp4"

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uCover;
uniform float uDepth;
uniform float uSmear;
uniform float uInvert;

vec3 ramp(float t, float d) {
  vec3 a0 = mix(vec3(0.05, 0.00, 0.30), vec3(0.28, 0.04, 0.42), d);
  vec3 a1 = mix(vec3(0.33, 0.08, 0.95), vec3(0.75, 0.15, 0.60), d);
  vec3 a2 = mix(vec3(0.95, 0.10, 0.40), vec3(1.00, 0.35, 0.35), d);
  vec3 a3 = mix(vec3(1.00, 0.48, 0.08), vec3(1.00, 0.65, 0.20), d);
  vec3 a4 = mix(vec3(1.00, 0.93, 0.20), vec3(1.00, 0.92, 0.55), d);
  if (t < 0.25) return mix(a0, a1, t / 0.25);
  if (t < 0.5) return mix(a1, a2, (t - 0.25) / 0.25);
  if (t < 0.75) return mix(a2, a3, (t - 0.5) / 0.25);
  return mix(a3, a4, (t - 0.75) / 0.25);
}

void main() {
  vec2 uv = (vUv - 0.5) * uCover + 0.5;
  float acc = 0.0;
  for (int i = -3; i <= 3; i++) {
    vec3 c = texture2D(uTex, uv + vec2(float(i) * uSmear, 0.0)).rgb;
    acc += dot(c, vec3(0.299, 0.587, 0.114));
  }
  float l = acc / 7.0;
  l = mix(l, 1.0 - l, uInvert);
  l = smoothstep(0.04, 0.9, l);
  gl_FragColor = vec4(ramp(l, uDepth), 1.0);
}`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn("[thermal-video] shader error:", gl.getShaderInfoLog(sh))
    return null
  }
  return sh
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export function ThermalVideo({
  onReady,
  invert = false,
}: {
  onReady: () => void
  /** Set true if the footage has bright backgrounds and dark people. */
  invert?: boolean
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" })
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
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, "aPos")
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    const uCover = gl.getUniformLocation(prog, "uCover")
    const uDepth = gl.getUniformLocation(prog, "uDepth")
    const uSmear = gl.getUniformLocation(prog, "uSmear")
    const uInvert = gl.getUniformLocation(prog, "uInvert")
    gl.uniform1i(gl.getUniformLocation(prog, "uTex"), 0)
    gl.uniform1f(uInvert, invert ? 1 : 0)

    const root = document.documentElement
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let ready = false
    let raf = 0
    let last = performance.now()
    let depth = 0
    let lastY = window.scrollY
    let vel = 0
    let rate = 1

    const resize = () => {
      const sc = window.innerWidth < 768 ? 0.5 : 0.75
      canvas.width = Math.max(2, Math.ceil(window.innerWidth * sc))
      canvas.height = Math.max(2, Math.ceil(window.innerHeight * sc))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    const frame = (now: number) => {
      const dt = reduceMotion ? 0 : Math.min(0.05, (now - last) / 1000)
      last = now

      const max = root.scrollHeight - window.innerHeight
      const target = max > 0 ? clamp01(window.scrollY / max) : 0
      depth += (target - depth) * (reduceMotion ? 1 : 1 - Math.exp(-dt * 5))
      const dS = reduceMotion ? 0 : Math.abs(window.scrollY - lastY)
      lastY = window.scrollY
      vel += (dS - vel) * 0.25
      root.style.setProperty("--depth", depth.toFixed(4))

      // Scrolling makes the crowd move faster.
      const wantRate = Math.min(3.5, 0.85 + vel * 0.06)
      if (Math.abs(wantRate - rate) > 0.04) {
        rate = wantRate
        video.playbackRate = rate
      }

      if (video.readyState >= 2 && video.videoWidth > 0) {
        const ca = canvas.width / canvas.height
        const va = video.videoWidth / video.videoHeight
        gl.uniform2f(uCover, ca > va ? 1 : ca / va, ca > va ? va / ca : 1)
        gl.uniform1f(uDepth, depth)
        gl.uniform1f(uSmear, 0.0012 + Math.min(vel, 40) * 0.00022)
        gl.activeTexture(gl.TEXTURE0)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video)
        gl.drawArrays(gl.TRIANGLES, 0, 3)

        if (!ready) {
          ready = true
          canvas.style.opacity = "1"
          onReady()
        }
      }

      if (!reduceMotion) raf = requestAnimationFrame(frame)
    }

    const start = () => {
      if (raf) return
      raf = requestAnimationFrame(frame)
    }

    const onData = () => {
      if (reduceMotion) {
        video.pause()
        frame(performance.now())
      } else {
        video.play().catch(() => {})
        start()
      }
    }

    resize()
    window.addEventListener("resize", resize)
    video.addEventListener("loadeddata", onData)
    video.addEventListener("playing", start)
    if (video.readyState >= 2) onData()

    return () => {
      window.removeEventListener("resize", resize)
      video.removeEventListener("loadeddata", onData)
      video.removeEventListener("playing", start)
      if (raf) cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <video
        ref={videoRef}
        className="dream-video"
        src={VIDEO_SRC}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="dream-canvas dream-thermal" style={{ opacity: 0 }} />
    </>
  )
}
