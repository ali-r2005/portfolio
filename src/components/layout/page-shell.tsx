import { cn } from "@/lib/utils"

/** The one content container every page uses. */
export function PageShell({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto max-w-6xl px-4 py-12 sm:px-6 md:px-8 md:py-16", className)}>{children}</div>
}
