/** Page title block used by every inner page. */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string
  title: string
  subtitle?: string
  children?: React.ReactNode
}) {
  return (
    <header className="mb-14 md:mb-20">
      <p data-reveal className="ds-eyebrow">
        {eyebrow}
      </p>
      <h1 data-reveal style={{ "--i": 1 } as React.CSSProperties} className="ds-h1 mt-5">
        {title}
      </h1>
      {subtitle && (
        <p data-reveal style={{ "--i": 2 } as React.CSSProperties} className="ds-lead mt-6 max-w-2xl">
          {subtitle}
        </p>
      )}
      {children && (
        <div data-reveal style={{ "--i": 3 } as React.CSSProperties} className="mt-8">
          {children}
        </div>
      )}
      <div data-reveal style={{ "--i": 3 } as React.CSSProperties} className="ds-heatbar mt-12 opacity-70" />
    </header>
  )
}
