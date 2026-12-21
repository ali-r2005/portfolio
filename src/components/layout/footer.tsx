import Link from "next/link"

const links = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/#contact" },
]

const socials = [
  { label: "GitHub", href: "https://github.com/ali-r2005" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ali-rami-63a998338" },
  { label: "X", href: "https://x.com/AliRami1219745" },
]

/** Dawn footer: a giant wordmark sinking into the horizon. */
export function Footer() {
  return (
    <footer className="relative z-10 overflow-hidden">
      <div className="mx-auto max-w-6xl px-5 pt-16 sm:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <p className="max-w-sm font-[family-name:var(--font-unbounded)] text-xl font-light leading-snug text-white [text-shadow:0_1px_18px_rgb(30_6_40/0.55)]">
            I build things that keep running while you sleep.
          </p>
          <div className="grid grid-cols-2 gap-x-16 gap-y-3">
            <nav aria-label="Footer" className="flex flex-col gap-3">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="ds-link w-fit text-[0.95rem] font-medium !text-white [text-shadow:0_1px_12px_rgb(30_6_40/0.5)]">
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="flex flex-col gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-link w-fit text-[0.95rem] font-medium !text-white [text-shadow:0_1px_12px_rgb(30_6_40/0.5)]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="ds-display mt-12 select-none whitespace-nowrap text-center !text-[19.5vw] !leading-[0.78] text-transparent [-webkit-text-stroke:1.5px_rgb(255_255_255/0.6)] [mask-image:linear-gradient(180deg,#000_30%,transparent_95%)]"
      >
        Ali Rami
      </p>

      <div className="mx-auto flex max-w-6xl justify-between px-5 pb-8 pt-4 sm:px-8">
        <span className="ds-eyebrow !text-white/85 [text-shadow:0_1px_12px_rgb(30_6_40/0.5)]">© {new Date().getFullYear()} Ali Rami</span>
        <span className="ds-eyebrow !text-white/85 [text-shadow:0_1px_12px_rgb(30_6_40/0.5)]">Made while dreaming</span>
      </div>
    </footer>
  )
}
