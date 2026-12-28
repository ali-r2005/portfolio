import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import { BASE_URL } from "@/lib/constants"
import { JsonLd } from "@/components/json-ld"
import { projects } from "@/data/projects"
import { experience } from "@/data/experience"
import { skills } from "@/data/skills"
import { ContactForm } from "@/components/contact-form"
import { getSortedPostsData } from "@/lib/posts"
import { Hero } from "@/components/home/hero"
import { SleepIntro } from "@/components/home/sleep-intro"
import { ScrollWords } from "@/components/home/scroll-words"
import { AlbumShelf } from "@/components/home/album-shelf"
import { SectionHeading } from "@/components/home/section-heading"
import "@/components/home/home.css"
import { ArrowUpRightIcon, EnvelopeIcon } from "@heroicons/react/24/outline"

const email = "ali.rami.6699@gmail.com"

const socialLinks = [
  { label: "GitHub", href: "https://github.com/ali-r2005" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ali-rami-63a998338" },
  { label: "X", href: "https://x.com/AliRami1219745" },
]

export const metadata: Metadata = {
  title: "Ali Rami — Full-Stack & Business Automation",
  description:
    "Full-Stack Developer & Business Automation Specialist portfolio showcasing projects, experience, and developer insights.",
  alternates: { canonical: BASE_URL },
  verification: { google: "67JqrtGmsNlwWPMETTnPthV9l5FDbHfdUVRbV7n-qFA" },
}

const i = (n: number) => ({ "--i": n }) as React.CSSProperties

export default function HomePage() {
  const jsonLdData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${BASE_URL}/#person`,
        name: "Ali Rami",
        jobTitle: "Full-Stack & Business Automation Specialist",
        url: BASE_URL,
        sameAs: ["https://github.com/ali-r2005", "https://www.linkedin.com/in/ali-rami-63a998338"],
        email: `mailto:${email}`,
      },
      {
        "@type": "WebSite",
        "@id": `${BASE_URL}/#website`,
        url: BASE_URL,
        name: "Ali Rami Portfolio",
        description:
          "Full-Stack Developer & Business Automation Specialist portfolio showcasing web development projects, technical experience, and insights.",
        publisher: { "@id": `${BASE_URL}/#person` },
      },
    ],
  }

  const latestPosts = getSortedPostsData().slice(0, 3)
  const now = experience[0]

  return (
    <div className="relative w-full">
      <JsonLd data={jsonLdData} />
      <SleepIntro />
      <Hero />

      {/* Track 01 — About */}
      <section id="about" className="mx-auto max-w-6xl px-5 pt-28 sm:px-8 md:pt-40">
        <p data-reveal className="ds-eyebrow">Track 01 / About</p>
        <ScrollWords
          className="mt-8 font-[family-name:var(--font-unbounded)] text-[clamp(1.6rem,3.6vw,3.1rem)] font-light leading-[1.18] tracking-[-0.02em] text-white"
          text="I turn ideas into real products. I like to understand a problem from both the technical and the business side, then design something scalable, maintainable and actually practical."
        />
        <ScrollWords
          className="mt-10 font-[family-name:var(--font-unbounded)] text-[clamp(1.6rem,3.6vw,3.1rem)] font-light leading-[1.18] tracking-[-0.02em] text-white"
          text="Over the past few years I've worked across the full stack, and lately I live in the JavaScript and TypeScript ecosystem: modern web apps, automation platforms and developer tools. Designing an API, architecting a system or polishing an interface, I like building software that solves real problems, and I keep learning better ways to do it."
        />
        <dl
          data-reveal
          className="ds-glass mt-16 grid divide-y divide-white/10 p-6 sm:p-8 md:grid-cols-3 md:divide-x md:divide-y-0"
        >
          {[
            ["Right now", `${now.role} at ${now.company}`],
            ["Home ground", "TypeScript, React, Next.js, n8n"],
            ["Builds", "Web apps, automations, dev tools"],
          ].map(([k, v]) => (
            <div
              key={k}
              className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0 md:px-6 md:py-0 md:first:pl-0 md:last:pr-0"
            >
              <dt className="ds-eyebrow !text-[0.6rem]">{k}</dt>
              <dd className="text-base text-white">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Track 02 — Work (pinned record shelf) */}
      <div className="pt-28 md:pt-20">
        <AlbumShelf projects={projects} />
      </div>

      {/* Track 03 — Stack */}
      <section id="stack" className="pt-28 md:pt-36">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <SectionHeading track="Track 03 / Stack" title="What I play with" />
        </div>
        <div className="flex flex-col gap-4 md:gap-6">
          {skills.map((group, gi) => (
            <div key={group.category} data-reveal style={i(gi)} className="ds-marquee">
              <div
                className="ds-marquee-track"
                data-reverse={gi % 2 ? "" : undefined}
                style={{ "--dur": `${34 + gi * 8}s` } as React.CSSProperties}
              >
                {[0, 1].map((copy) => (
                  <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1 || undefined}>
                    {[...group.items, ...group.items].map((item, k) => (
                      <span key={`${item}-${k}`} className="flex items-center">
                        <span
                          className={`px-5 font-[family-name:var(--font-unbounded)] text-[clamp(1.6rem,4.4vw,3.6rem)] font-light uppercase tracking-[-0.02em] md:px-8 ${
                            k % 3 === 1
                              ? "text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.5)]"
                              : "text-white/90"
                          }`}
                        >
                          {item}
                        </span>
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[linear-gradient(135deg,var(--heat-3),var(--heat-5))]" />
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-wrap gap-x-8 gap-y-2 px-5 sm:px-8">
          {skills.map((g) => (
            <span key={g.category} className="ds-eyebrow">
              {g.category}
            </span>
          ))}
        </div>
      </section>

      {/* Track 04 — Experience */}
      <section id="experience" className="mx-auto max-w-6xl px-5 pt-28 sm:px-8 md:pt-40">
        <SectionHeading track="Track 04 / Experience" title="Where I've played" />
        <ol className="border-t border-white/10">
          {experience.map((exp, n) => (
            <li
              key={`${exp.company}-${exp.role}`}
              data-reveal
              style={i(n)}
              className="track-row grid gap-4 border-b border-white/10 px-2 py-8 md:grid-cols-[4rem_1fr_12rem] md:gap-8 md:px-4 md:py-10"
            >
              <span className="font-[family-name:var(--font-unbounded)] text-sm text-white/40 tabular-nums">
                {String(n + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="ds-h3">{exp.role}</h3>
                <p className="mt-1 text-base text-[#ffd28a]">{exp.company}</p>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/70">{exp.description}</p>
                {exp.toolsUsed && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {exp.toolsUsed.slice(0, 6).map((t) => (
                      <span key={t} className="ds-chip">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className="ds-eyebrow !text-white/80 md:pt-1.5 md:text-right">{exp.period}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Track 05 — Writing */}
      <section id="writing" className="mx-auto max-w-6xl px-5 pt-28 sm:px-8 md:pt-40">
        <SectionHeading track="Track 05 / Writing" title="Notes from the dream">
          <Link href="/blog" className="ds-btn-ghost !py-2.5">
            All articles
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </Link>
        </SectionHeading>
        <div className="grid gap-6 md:grid-cols-3">
          {latestPosts.map((post, n) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              data-reveal
              style={i(n)}
              className="group ds-glass flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={post.coverImage}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <span className="ds-eyebrow !text-[0.6rem]">{post.date}</span>
                <h3 className="ds-h3 mt-3">{post.title}</h3>
                <p className="mt-3 line-clamp-3 text-base leading-relaxed text-white/70">{post.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Track 06 — Contact, at dawn */}
      <section id="contact" className="mx-auto max-w-6xl scroll-mt-28 px-5 pb-28 pt-28 sm:px-8 md:pb-36 md:pt-40">
        <div className="grid gap-12 md:grid-cols-[1fr_1.1fr] md:gap-16">
          <div>
            <p data-reveal className="ds-eyebrow !text-white/80">Track 06 / Contact</p>
            <h2 data-reveal style={i(1)} className="ds-h1 mt-5">
              Say hi before I <span className="ds-heat-text">wake up</span>
            </h2>
            <p data-reveal style={i(2)} className="ds-lead mt-6 max-w-md !text-white/85">
              Questions, opportunities, or just want to say hi. I read every message.
            </p>
            <a
              data-reveal
              style={i(3)}
              href={`mailto:${email}`}
              className="ds-link mt-10 inline-flex items-center gap-3 text-lg text-white sm:text-xl"
            >
              <EnvelopeIcon className="h-5 w-5" />
              {email}
            </a>
            <div data-reveal style={i(4)} className="mt-8 flex flex-wrap gap-3">
              {socialLinks.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="ds-btn-ghost !py-2.5">
                  {l.label}
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>
          <div data-reveal style={i(2)} className="ds-glass p-6 sm:p-8">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  )
}
