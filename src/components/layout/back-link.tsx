import Link from "next/link"
import { ArrowLeftIcon } from "@heroicons/react/24/outline"

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group mb-10 inline-flex items-center gap-3 ds-eyebrow transition-colors hover:text-white">
      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 transition-transform duration-500 group-hover:-translate-x-1">
        <ArrowLeftIcon className="h-4 w-4" />
      </span>
      {children}
    </Link>
  )
}
