import Link from "next/link"
import { Logo } from "@/components/layout/logo"

const links = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/#contact" },
]

const social = [
  { label: "GitHub", href: "https://github.com/ali-r2005" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ali-rami-63a998338" },
  { label: "X", href: "https://x.com/AliRami1219745" },
]

export function Footer() {
  return (
    <footer className="relative z-10 mt-auto border-t border-border bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <Link href="/">
            <Logo />
          </Link>
          <p className="ds-eyebrow mt-3">I build things that keep running while you sleep.</p>
        </div>

        <nav className="ds-eyebrow flex flex-wrap gap-x-6 gap-y-3" aria-label="Footer">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-white">
              {l.label}
            </Link>
          ))}
          <span aria-hidden="true" className="hidden text-white/25 md:inline">
            |
          </span>
          {social.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
      <p className="ds-eyebrow pb-8 text-center text-[0.6rem] text-white/45">© {new Date().getFullYear()} Ali Rami</p>
    </footer>
  )
}
