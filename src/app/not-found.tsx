import Link from "next/link"
import { Button } from "@/components/ui/button"
import { PageShell } from "@/components/layout/page-shell"

export default function NotFound() {
  return (
    <PageShell className="flex min-h-[70vh] flex-col items-start justify-center">
      <p className="ds-eyebrow">Vol. 00 / Lost in the dream</p>
      <h1 className="ds-name mt-4">404</h1>
      <div className="ds-heatbar mt-8 w-full max-w-md" />
      <p className="mt-8 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
        This page took a wrong turn. You&apos;ve wandered somewhere that doesn&apos;t exist, but it&apos;s easy to find your
        way back.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Link href="/">
          <Button variant="default" size="lg">
            Return Home
          </Button>
        </Link>
        <Link href="/projects">
          <Button variant="outline" size="lg">
            Browse Projects
          </Button>
        </Link>
      </div>
    </PageShell>
  )
}
