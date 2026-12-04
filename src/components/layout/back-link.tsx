import Link from "next/link"
import { ArrowLeftIcon } from "@heroicons/react/24/outline"

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="ds-eyebrow mb-8 inline-flex items-center gap-3 transition-colors hover:text-white"
    >
      <ArrowLeftIcon className="size-4" />
      {children}
    </Link>
  )
}
