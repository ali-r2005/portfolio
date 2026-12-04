/**
 * The title block at the top of every page: small wide-caps eyebrow, big thin
 * title, one line of context, and the heat bar as a divider. Optional children
 * (buttons, tags) go under the subtitle.
 */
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
    <header className="mb-10 md:mb-12">
      <p className="ds-eyebrow">{eyebrow}</p>
      <h1 className="ds-h1 mt-4">{title}</h1>
      {subtitle && <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">{subtitle}</p>}
      {children && <div className="mt-6">{children}</div>}
      <div className="ds-heatbar mt-8 md:mt-10" />
    </header>
  )
}
