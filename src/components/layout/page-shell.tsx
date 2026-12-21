import { cn } from "@/lib/utils"

/** Page container: same width and gutters on every page. */
export function PageShell({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 pb-24 pt-32 sm:px-8 md:pt-40", className)}>{children}</div>
}
