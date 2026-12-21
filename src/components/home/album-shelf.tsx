"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import type { Project } from "@/data/projects"
import { AlbumSleeve } from "./album-sleeve"
import { ArrowUpRightIcon } from "@heroicons/react/24/outline"

/**
 * Projects as a shelf of records you flip through. On larger screens the
 * section pins and vertical scroll slides the shelf sideways; the record in the
 * middle faces you and its vinyl slides out, the others turn away. On phones
 * it is a simple swipeable row.
 */
export function AlbumShelf({ projects }: { projects: Project[] }) {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track) return
    const mq = window.matchMedia("(min-width: 768px)")
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const items = Array.from(track.children) as HTMLElement[]

    let raf = 0
    let overflow = 0
    let lastActive = -1

    const measure = () => {
      if (!mq.matches) {
        section.style.height = ""
        track.style.transform = ""
        items.forEach((el) => (el.style.transform = ""))
        return
      }
      overflow = Math.max(0, track.scrollWidth - window.innerWidth)
      section.style.height = `${window.innerHeight + overflow}px`
    }

    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (!mq.matches) return
      const rect = section.getBoundingClientRect()
      const range = rect.height - window.innerHeight
      const p = range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0
      const x = -p * overflow
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`

      // Coverflow: records turn toward you as they reach the middle
      const mid = window.innerWidth / 2
      let best = 0
      let bestD = Infinity
      items.forEach((el, i) => {
        const c = el.offsetLeft + el.offsetWidth / 2 + x
        const d = (c - mid) / window.innerWidth
        if (Math.abs(d) < bestD) {
          bestD = Math.abs(d)
          best = i
        }
        if (!reduce) {
          const rot = Math.max(-1, Math.min(1, d * 1.6)) * -22
          const s = 1 - Math.min(0.14, Math.abs(d) * 0.18)
          el.style.transform = `perspective(1200px) rotateY(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`
        }
      })
      if (best !== lastActive) {
        lastActive = best
        setActive(best)
      }
    }

    measure()
    raf = requestAnimationFrame(frame)
    window.addEventListener("resize", measure)
    mq.addEventListener("change", measure)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", measure)
      mq.removeEventListener("change", measure)
    }
  }, [])

  return (
    <section ref={sectionRef} id="work" className="relative scroll-mt-24">
      <div className="md:sticky md:top-0 md:flex md:h-screen md:flex-col md:justify-center md:overflow-hidden">
        <div className="mx-auto mb-10 flex w-full max-w-6xl items-end justify-between gap-6 px-5 sm:px-8 md:mb-12">
          <div>
            <p data-reveal className="ds-eyebrow">Track 02 / Work</p>
            <h2 data-reveal style={{ "--i": 1 } as React.CSSProperties} className="ds-h2 mt-4">
              Selected records
            </h2>
          </div>
          <div data-reveal style={{ "--i": 2 } as React.CSSProperties} className="flex items-center gap-6">
            <span className="hidden font-[family-name:var(--font-unbounded)] text-sm tabular-nums text-white/60 md:block">
              <span className="text-white">{String(active + 1).padStart(2, "0")}</span> / {String(projects.length).padStart(2, "0")}
            </span>
            <Link href="/projects" className="ds-btn-ghost !py-2.5">
              All
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-6 [scrollbar-width:none] sm:px-8 md:snap-none md:gap-16 md:overflow-visible md:px-[calc((100vw-min(26rem,34vw))/2)] md:pb-0 md:will-change-transform"
        >
          {projects.map((p, i) => (
            <div
              key={p.slug}
              data-active={i === active || undefined}
              className="album-slot w-[78vw] shrink-0 snap-center sm:w-[60vw] md:w-[min(26rem,34vw)]"
            >
              <AlbumSleeve project={p} index={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
