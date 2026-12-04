import { ArrowDownIcon } from "@heroicons/react/24/outline"

const SEED = "ALIRAMI2026"

/** Deterministic barcode bars generated from the seed text. */
function buildBars() {
  const bars: { x: number; w: number }[] = []
  let x = 0
  for (let i = 0; i < 46; i++) {
    const code = SEED.charCodeAt(i % SEED.length)
    const w = 1 + ((code * (i + 3)) % 4)
    bars.push({ x, w })
    x += w + 1 + ((code + i) % 3)
  }
  return { bars, width: x }
}

const barcode = buildBars()

const links = [
  { label: "GitHub", href: "https://github.com/ali-r2005" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ali-rami-63a998338" },
]

/**
 * Hero shown as a framed poster: giant thin name, wide role line, thermal
 * colour bar, and small print in the corners.
 */
export function HeroPoster() {
  return (
    <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-4 py-24 sm:px-6 md:px-8">
      <div data-slot="card" className="dream-poster dream-in rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10">
        {/* Top small print */}
        <div className="dream-wide mb-8 flex items-center justify-between text-[0.65rem] text-white/70 sm:text-xs">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500 shadow-[0_0_10px_#ff2a2a]" />
            Rec 00:00
          </span>
          <span>Vol. 01 / Falling</span>
        </div>

        {/* Name */}
        <h1 className="ds-name dream-in" style={{ ["--d" as string]: "0.3s" }}>
          Ali Rami
        </h1>

        <p
          className="dream-wide dream-in mt-6 text-xs text-white/85 sm:text-sm md:text-base"
          style={{ ["--d" as string]: "0.6s" }}
        >
          Full-Stack &amp; Business Automation
        </p>

        <div className="ds-heatbar dream-in mt-8 !h-3.5" style={{ ["--d" as string]: "0.9s" }} />

        {/* Bottom small print */}
        <div
          className="dream-in mt-8 grid gap-6 border-t border-white/20 pt-6 md:grid-cols-[1.2fr_1fr_auto] md:items-end"
          style={{ ["--d" as string]: "1.2s" }}
        >
          <p className="dream-thin text-lg font-light leading-snug tracking-wide text-white md:text-xl">
            I build things that keep running while you sleep.
          </p>

          <p className="dream-wide text-[0.65rem] leading-relaxed text-white/70">
            Stay a little longer. It gets weirder, and better, below.
          </p>

          <div className="flex flex-col gap-3 md:items-end">
            <svg
              viewBox={`0 0 ${barcode.width} 36`}
              className="h-9 w-36 text-white/85"
              aria-hidden="true"
              preserveAspectRatio="none"
            >
              {barcode.bars.map((b) => (
                <rect key={b.x} x={b.x} y="0" width={b.w} height="36" fill="currentColor" />
              ))}
            </svg>
            <div className="dream-wide flex gap-4 text-[0.65rem] text-white/75">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="dream-wide absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[0.6rem] text-white/70">
        Scroll to fall
        <ArrowDownIcon className="dream-cue size-5" />
      </div>
    </section>
  )
}
