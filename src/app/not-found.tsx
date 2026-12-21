import Link from "next/link"
import { PageShell } from "@/components/layout/page-shell"
import { ArrowUpRightIcon } from "@heroicons/react/24/outline"

export default function NotFound() {
  return (
    <PageShell className="flex min-h-[80svh] flex-col justify-center">
      <p data-reveal className="ds-eyebrow">Error 404 / Lost in the dream</p>
      <h1 data-reveal style={{ "--i": 1 } as React.CSSProperties} className="ds-display mt-6">
        4<span className="ds-heat-text">0</span>4
      </h1>
      <p data-reveal style={{ "--i": 2 } as React.CSSProperties} className="ds-lead mt-8 max-w-md">
        You wandered into a part of the dream that doesn&apos;t exist. Let&apos;s find the way back.
      </p>
      <div data-reveal style={{ "--i": 3 } as React.CSSProperties} className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="ds-btn">
          Wake up at home
        </Link>
        <Link href="/projects" className="ds-btn-ghost">
          Browse records
          <ArrowUpRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </PageShell>
  )
}
