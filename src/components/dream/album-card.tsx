export type Album = {
  /** What the work actually is */
  title: string
  /** The "album" name printed big on the cover */
  cover: string
  /** Which cover art to draw */
  art: "layers" | "loops" | "orbit"
  description: string
  tracks: { name: string; length: string }[]
}

/**
 * A "What I Do" area presented as a vinyl album. The sleeve itself is the
 * card: cover art, album name, what the work is, and the skills as the
 * tracklist. A record peeks out behind it and slides out and spins on hover.
 */
export function AlbumCard({ album, index }: { album: Album; index: number }) {
  const vol = String(index + 1).padStart(2, "0")

  return (
    <article className="dream-album group">
      <div className="dream-album-stage">
        {/* The record, sitting half inside the sleeve */}
        <div className="dream-album-record" aria-hidden="true">
          <div className="dream-album-vinyl">
            <span className="dream-album-label">
              <span className="dream-wide text-[0.45rem] text-black/70">Side A</span>
            </span>
          </div>
        </div>

        {/* The sleeve (the card) */}
        <div className={`dream-album-cover dream-album-art-${album.art}`}>
          <div className="dream-album-scrim" aria-hidden="true" />
          <div className="dream-album-shine" aria-hidden="true" />

          <div className="dream-album-body relative flex flex-col p-6">
            <div className="dream-wide flex items-start justify-between text-[0.55rem] text-white/80">
              <span>Ali Rami</span>
              <span>Vol. {vol}</span>
            </div>

            <p className="dream-thin mt-6 text-3xl font-light leading-none tracking-[0.12em] text-white drop-shadow-[0_2px_12px_rgb(0_0_0_/_0.5)]">
              {album.cover}
            </p>

            <div className="mt-auto pt-10">
              <h3 className="text-lg font-semibold text-white">{album.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/85">{album.description}</p>

              <ol className="mt-4 space-y-1.5 border-t border-white/20 pt-3">
                {album.tracks.map((track, i) => (
                  <li key={track.name} className="flex items-baseline gap-3 text-sm text-white">
                    <span className="w-4 tabular-nums text-white/55">{i + 1}</span>
                    <span className="flex-1 font-medium">{track.name}</span>
                    <span className="tabular-nums text-white/55">{track.length}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
