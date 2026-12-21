import "./album.css"
import Image from "next/image"
import Link from "next/link"
import type { Project } from "@/data/projects"

// Each record gets its own thermal angle so the shelf feels like a series
const ANGLES = [135, 200, 60, 300, 20, 250]

/**
 * A project as a record: the sleeve is the cover (screenshot through a thermal
 * duotone), the tracklist is the stack, and a vinyl slides out on hover.
 */
export function AlbumSleeve({ project, index, sizes }: { project: Project; index: number; sizes?: string }) {
  const no = String(index + 1).padStart(2, "0")
  const year = project.lastModified.slice(0, 4)
  const cover = project.images[0]
  const angle = ANGLES[index % ANGLES.length]

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="album group relative block aspect-square w-full"
      aria-label={`${project.title}, view project`}
    >
      {/* Vinyl, tucked behind the sleeve */}
      <span className="album-vinyl" aria-hidden="true">
        <span className="album-label" style={{ background: `conic-gradient(from ${angle}deg, var(--heat-2), var(--heat-3), var(--heat-4), var(--heat-5), var(--heat-2))` }}>
          <span className="album-hole" />
        </span>
      </span>

      {/* Sleeve */}
      <span className="album-sleeve">
        {cover && (
          <Image
            src={cover}
            alt=""
            fill
            sizes={sizes ?? "(min-width: 768px) 420px, 80vw"}
            className="album-cover object-cover"
          />
        )}
        <span
          className="album-tint"
          style={{ background: `linear-gradient(${angle}deg, var(--heat-1), var(--heat-2) 30%, var(--heat-3) 55%, var(--heat-4) 80%, var(--heat-5))` }}
        />
        <span className="album-shade" />

        <span className="relative flex h-full flex-col justify-between p-5 sm:p-6">
          <span className="flex items-start justify-between">
            <span className="ds-eyebrow !text-white/80">AR—{no}</span>
            <span className="ds-eyebrow !text-white/80">{year}</span>
          </span>

          <span>
            <span className="ds-h3 block !text-xl uppercase !leading-tight sm:!text-2xl">{project.title}</span>
            <span className="mt-4 block border-t border-white/20 pt-3">
              <span className="ds-eyebrow !text-[0.6rem] !text-white/60">Side A</span>
              <span className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[0.78rem] text-white/85">
                {project.tech.slice(0, 4).map((t, i) => (
                  <span key={t} className="truncate">
                    <span className="mr-1.5 text-white/45">{i + 1}.</span>
                    {t}
                  </span>
                ))}
              </span>
            </span>
          </span>
        </span>
      </span>
    </Link>
  )
}
