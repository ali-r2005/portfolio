/** "Track 0X / Name" label + big title, shared by every home section. */
export function SectionHeading({
  track,
  title,
  children,
}: {
  track: string
  title: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
      <div>
        <p data-reveal className="ds-eyebrow">
          {track}
        </p>
        <h2 data-reveal style={{ "--i": 1 } as React.CSSProperties} className="ds-h2 mt-4">
          {title}
        </h2>
      </div>
      {children && (
        <div data-reveal style={{ "--i": 2 } as React.CSSProperties}>
          {children}
        </div>
      )}
    </div>
  )
}
