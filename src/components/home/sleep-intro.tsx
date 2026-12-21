"use client"

import { useEffect, useRef } from "react"
import "./sleep-intro.css"
import { dream } from "@/components/dream/dream-store"

const LENGTH = 3600 // ms

// Teardown is deferred one tick so a StrictMode remount can cancel it
let pendingTeardown: number | undefined

/**
 * Falling asleep: "close your eyes", the lids flutter open on a blurred dream,
 * blink, then open fully. Plays once per session on the home page (decided
 * before paint by the boot script in the layout, so there is no flash).
 * Click, tap or any key skips it.
 */
export function SleepIntro() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    window.clearTimeout(pendingTeardown)
    const root = document.documentElement
    if (!root.hasAttribute("data-intro")) return

    let done = false
    const finish = () => {
      if (done) return
      done = true
      try {
        sessionStorage.setItem("dreamt", "1")
      } catch {}
      ref.current?.classList.add("sleep-intro-out")
      root.setAttribute("data-awake", "")
      root.style.overflow = ""
      dream.lenis?.start()
      // Leave the attribute a little longer so the hero entrance timing holds
      window.setTimeout(() => {
        root.removeAttribute("data-intro")
        root.removeAttribute("data-awake")
      }, 2600)
    }

    root.style.overflow = "hidden"
    // Lenis may mount a frame later
    const stopLater = window.setTimeout(() => dream.lenis?.stop(), 0)
    window.scrollTo(0, 0)
    const timer = window.setTimeout(finish, LENGTH)
    const skip = () => finish()
    window.addEventListener("keydown", skip, { once: true })

    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(stopLater)
      window.removeEventListener("keydown", skip)
      if (!done) {
        pendingTeardown = window.setTimeout(() => {
          root.style.overflow = ""
          root.removeAttribute("data-intro")
          root.removeAttribute("data-awake")
          dream.lenis?.start()
        }, 0)
      }
    }
  }, [])

  return (
    <div
      ref={ref}
      className="sleep-intro"
      aria-hidden="true"
      onClick={() => window.dispatchEvent(new KeyboardEvent("keydown"))}
    >
      <div className="sleep-blur" />
      <div className="sleep-lid sleep-lid-top" />
      <div className="sleep-lid sleep-lid-bottom" />
      <p className="sleep-line sleep-line-a">close your eyes</p>
      <p className="sleep-line sleep-line-b">and fall</p>
      <span className="sleep-skip">Tap to skip</span>
    </div>
  )
}
