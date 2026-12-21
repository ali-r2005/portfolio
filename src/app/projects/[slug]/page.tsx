import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowRightIcon, ArrowUpRightIcon } from "@heroicons/react/24/outline"
import { AlbumSleeve } from "@/components/home/album-sleeve"
import { ProjectImageGallery } from "@/components/project-image-gallery"
import { projects } from "@/data/projects"
import { BASE_URL } from "@/lib/constants"

import { JsonLd } from "@/components/json-ld"
import { PageShell } from "@/components/layout/page-shell"
import { BackLink } from "@/components/layout/back-link"

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((p) => p.slug === slug)
  if (!project) return {}

  const firstImage = project.images[0]
  const imageUrl = firstImage
    ? firstImage.startsWith("http")
      ? firstImage
      : `${BASE_URL}${firstImage}`
    : `${BASE_URL}/og-image.png`

  return {
    title: project.title,
    description: project.description,
    alternates: {
      canonical: `${BASE_URL}/projects/${project.slug}`,
    },
    openGraph: {
      title: `${project.title} | Ali Rami Projects`,
      description: project.description,
      url: `${BASE_URL}/projects/${project.slug}`,
      images: [
        {
          url: imageUrl,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | Ali Rami Projects`,
      description: project.description,
      images: [imageUrl],
    },
  }
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = projects.find((p) => p.slug === slug)
  if (!project) notFound()

  const jsonLdData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": project.title,
    "description": project.description,
    "url": `${BASE_URL}/projects/${project.slug}`,
    "applicationCategory": "DeveloperApplication",
    "author": {
      "@type": "Person",
      "name": "Ali Rami",
      "url": BASE_URL,
    },
    ...(project.images[0] && {
      "image": project.images[0].startsWith("http") ? project.images[0] : `${BASE_URL}${project.images[0]}`
    })
  }

  const index = projects.findIndex((p) => p.slug === project.slug)
  const next = projects[(index + 1) % projects.length]
  const nextIndex = (index + 1) % projects.length
  const no = String(index + 1).padStart(2, "0")

  const notes: { label: string; content: React.ReactNode }[] = []
  if (project.overview) notes.push({ label: "Overview", content: <p className="ds-lead">{project.overview}</p> })
  if (project.features)
    notes.push({
      label: "Key features",
      content: (
        <ol className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
          {project.features.map((f, i) => (
            <li key={f} className="flex gap-4 border-b border-white/10 pb-4 text-base text-white/85">
              <span className="font-[family-name:var(--font-unbounded)] text-xs text-white/40 tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              {f}
            </li>
          ))}
        </ol>
      ),
    })
  if (project.architecture)
    notes.push({ label: "Architecture", content: <p className="ds-lead">{project.architecture}</p> })

  return (
    <PageShell>
      <JsonLd data={jsonLdData} />
      <BackLink href="/projects">All records</BackLink>

      <header className="mb-20 grid items-center gap-12 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-16">
        <div data-reveal className="pr-[14%] md:pr-[16%]">
          <AlbumSleeve project={project} index={index} sizes="(min-width: 768px) 360px, 80vw" />
        </div>
        <div>
          <p data-reveal className="ds-eyebrow">
            AR—{no} · {project.lastModified.slice(0, 4)}
          </p>
          <h1
            data-reveal
            style={{ "--i": 1 } as React.CSSProperties}
            className="ds-h1 mt-5 !text-[clamp(2rem,4.6vw,3.9rem)]"
          >
            {project.title}
          </h1>
          <p data-reveal style={{ "--i": 2 } as React.CSSProperties} className="ds-lead mt-6">
            {project.description}
          </p>
          <div data-reveal style={{ "--i": 3 } as React.CSSProperties} className="mt-8 flex flex-wrap gap-3">
            {project.live && (
              <a href={project.live} target="_blank" rel="noopener noreferrer" className="ds-btn">
                Visit live
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            )}
            {project.github && (
              <a href={project.github} target="_blank" rel="noopener noreferrer" className="ds-btn-ghost">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
                Source
              </a>
            )}
          </div>
          <div data-reveal style={{ "--i": 4 } as React.CSSProperties} className="mt-10 border-t border-white/10 pt-6">
            <p className="ds-eyebrow !text-[0.6rem]">Tracklist</p>
            <ol className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
              {project.tech.map((t, i) => (
                <li key={t} className="text-[0.95rem] text-white/85">
                  <span className="mr-2 text-white/40">{i + 1}.</span>
                  {t}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </header>

      {project.images.length > 0 && (
        <section data-reveal className="mb-24">
          <ProjectImageGallery images={project.images} alt={project.title} />
        </section>
      )}

      {notes.length > 0 && (
        <section className="mb-24">
          <p data-reveal className="ds-eyebrow mb-10">Liner notes</p>
          <div className="flex flex-col">
            {notes.map((n, i) => (
              <div
                key={n.label}
                data-reveal
                style={{ "--i": i } as React.CSSProperties}
                className="grid gap-6 border-t border-white/10 py-10 md:grid-cols-[14rem_1fr] md:gap-12"
              >
                <h2 className="ds-h3 uppercase">{n.label}</h2>
                <div>{n.content}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {next && next.slug !== project.slug && (
        <Link
          href={`/projects/${next.slug}`}
          data-reveal
          className="group ds-glass flex items-center justify-between gap-6 p-6 sm:p-8"
        >
          <div>
            <p className="ds-eyebrow">Next record · AR—{String(nextIndex + 1).padStart(2, "0")}</p>
            <p className="ds-h2 mt-3 !text-[clamp(1.4rem,3vw,2.4rem)]">{next.title}</p>
          </div>
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/20 transition-transform duration-700 group-hover:translate-x-2">
            <ArrowRightIcon className="h-5 w-5" />
          </span>
        </Link>
      )}
    </PageShell>
  )
}
