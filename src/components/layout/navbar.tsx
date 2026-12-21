"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/layout/logo"
import { dream } from "@/components/dream/dream-store"
import { ArrowUpRightIcon, Bars2Icon, XMarkIcon } from "@heroicons/react/24/outline"

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
]

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(href + "/")
}

/**
 * Floating glass pill. Slips away while you scroll down into the dream and
 * floats back the moment you scroll up. On phones it opens a full-screen menu.
 */
export function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 6) return
      setHidden(y > last && y > 160)
      last = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Freeze the page while the menu is open
  useEffect(() => {
    if (open) dream.lenis?.stop()
    else dream.lenis?.start()
    document.documentElement.style.overflow = open ? "hidden" : ""
  }, [open])

  return (
    <>
      <header
        className={cn(
          "site-nav fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 sm:pt-4",
          hidden && !open && "-translate-y-[130%]",
        )}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border border-white/12 bg-[rgb(10_5_28/0.55)] pl-5 pr-2 shadow-[0_10px_40px_-20px_rgb(0_0_0/0.8)] backdrop-blur-xl">
          <Link href="/" aria-label="Ali Rami, home" onClick={() => setOpen(false)}>
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {navLinks.map((link) => {
              const active = isActive(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-4 py-2 font-[family-name:var(--font-unbounded)] text-[0.64rem] uppercase tracking-[0.18em] transition-colors",
                    active ? "text-white" : "text-white/60 hover:text-white",
                  )}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-4 -bottom-0.5 h-px bg-[linear-gradient(90deg,transparent,var(--primary),transparent)]" />
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/#contact" className="ds-btn hidden !px-5 !py-2.5 md:inline-flex">
              Let&apos;s talk
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white md:hidden"
            >
              {open ? <XMarkIcon className="h-5 w-5" /> : <Bars2Icon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen menu (phones) */}
      <div
        className={cn(
          "fixed inset-0 z-40 flex flex-col justify-between bg-[rgb(6_3_18/0.92)] px-6 pb-10 pt-28 backdrop-blur-2xl transition-[opacity,visibility] duration-500 md:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
        aria-hidden={!open}
      >
        <nav className="flex flex-col gap-2" aria-label="Mobile">
          {[...navLinks, { label: "Contact", href: "/#contact" }].map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              tabIndex={open ? 0 : -1}
              style={{ transitionDelay: open ? `${120 + i * 70}ms` : "0ms" }}
              className={cn(
                "font-[family-name:var(--font-unbounded)] text-4xl font-light uppercase tracking-tight transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                open ? "translate-y-0 opacity-100 blur-0" : "translate-y-6 opacity-0 blur-sm",
                isActive(pathname, link.href) ? "ds-heat-text" : "text-white",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="ds-eyebrow">I build things that keep running while you sleep.</p>
      </div>
    </>
  )
}
