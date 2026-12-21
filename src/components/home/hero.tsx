import Link from "next/link"
import { HandsLayer } from "./hands-layer"
import { ArrowDownIcon, ArrowUpRightIcon } from "@heroicons/react/24/outline"

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties

/**
 * Opening scene: the thermal hands reach for the moon behind everything; the
 * name rises out of the dark at the bottom of the screen.
 */
export function Hero() {
  return (
    <section className="relative flex h-[100svh] min-h-[560px] flex-col justify-end overflow-hidden">
      <HandsLayer />
      {/* Keeps the name legible over the lower hand */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#05030f]/80 via-[#05030f]/25 to-transparent" />

      <div className="relative mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8 md:pb-14">
        <div className="mb-6 flex items-center gap-3 hero-in" style={d(0.2)}>
          <span className="h-px w-10 bg-[linear-gradient(90deg,var(--heat-2),var(--heat-4))]" />
          <span className="ds-eyebrow !text-white/80">Full-stack &amp; automation developer</span>
        </div>

        <h1 className="ds-display" aria-label="Ali Rami">
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="hero-rise block" style={d(0.35)}>Ali</span>
          </span>
          <span className="block overflow-hidden pb-[0.06em] md:pl-[0.9em]">
            <span className="hero-rise block" style={d(0.5)}>
              Ram<span className="ds-heat-text">i</span>
            </span>
          </span>
        </h1>

        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="hero-in max-w-sm text-lg leading-relaxed text-white/85" style={d(0.8)}>
            I build things that keep running while you sleep. Web apps, automations and the systems between them.
          </p>
          <div className="hero-in flex flex-wrap gap-3" style={d(0.95)}>
            <Link href="#work" className="ds-btn">
              See my work
              <ArrowDownIcon className="h-3.5 w-3.5" />
            </Link>
            <Link href="#contact" className="ds-btn-ghost">
              Say hi
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

    </section>
  )
}
