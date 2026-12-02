export type Album = {
  /** What the work actually is, shown under the cover */
  title: string
  /** The "album" name printed on the cover */
  cover: string
  /** Which cover art to draw */
  art: "layers" | "loops" | "orbit"
  description: string
  tracks: { name: string; length: string }[]
}

/**
 * A "What I Do" area presented as a vinyl album: a square sleeve with
 * thermal cover art, a record peeking out that slides further and spins on
 * hover, and the tracklist underneath.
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

        {/* The sleeve */}
        <div className={`dream-album-cover dream-album-art-${album.art}`}>
          <div className="dream-album-shine" aria-hidden="true" />
          <div className="relative flex h-full flex-col justify-between p-5">
            <div className="dream-wide flex items-start justify-between text-[0.55rem] text-white/80">
              <span>Ali Rami</span>
              <span>Vol. {vol}</span>
            </div>
            <div>
              <p className="dream-thin text-2xl font-light leading-none tracking-[0.12em] text-white md:text-3xl">
                {album.cover}
              </p>
              <p className="dream-wide mt-3 text-[0.5rem] text-white/70">
                {album.tracks.length} tracks · 33⅓ rpm
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Liner notes */}
      <div className="dream-album-notes">
        <h3 className="text-lg font-semibold text-foreground">{album.title}</h3>
        <p className="mt-1 text-xs uppercase tracking-wider text-white/60">Ali Rami · Vol. {vol}</p>
        <p className="mt-4 text-base leading-relaxed text-text-secondary">{album.description}</p>
        <ol className="mt-5 space-y-2 border-t border-white/10 pt-4">
          {album.tracks.map((track, i) => (
            <li key={track.name} className="flex items-baseline gap-3 text-sm text-white/85">
              <span className="w-5 tabular-nums text-white/45">{i + 1}</span>
              <span className="flex-1">{track.name}</span>
              <span className="tabular-nums text-white/45">{track.length}</span>
            </li>
          ))}
        </ol>
      </div>
    </article>
  )
}
