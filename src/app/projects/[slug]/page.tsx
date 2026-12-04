import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { ProjectImageGallery } from "@/components/project-image-gallery"
import { projects } from "@/data/projects"
import { BASE_URL } from "@/lib/constants"

import { JsonLd } from "@/components/json-ld"
import { PageShell } from "@/components/layout/page-shell"
import { PageHeader } from "@/components/layout/page-header"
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

  return (
    <PageShell>
      <JsonLd data={jsonLdData} />
      <BackLink href="/projects">Back to projects</BackLink>

      <PageHeader eyebrow="Vol. 02 / Project" title={project.title} subtitle={project.description}>
        <div className="flex flex-wrap gap-2">
          {project.tech.map((t) => (
            <Badge key={t} variant="secondary" className="bg-sidebar text-sm text-muted-foreground">
              {t}
            </Badge>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-5">
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-primary hover:underline"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              Source
            </a>
          )}
          {project.live && (
            <a
              href={project.live}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-primary hover:underline"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              Live
            </a>
          )}
        </div>
      </PageHeader>

      <div className="mb-10">
        <ProjectImageGallery images={project.images} alt={project.title} />
      </div>

      {project.overview && (
        <Card className="mb-6 border-border bg-card p-6 md:p-8">
          <h2 className="ds-eyebrow mb-4">Overview</h2>
          <p className="text-base leading-relaxed text-text-secondary">{project.overview}</p>
        </Card>
      )}

      {project.features && (
        <Card className="mb-6 border-border bg-card p-6 md:p-8">
          <h2 className="ds-eyebrow mb-4">Key Features</h2>
          <ul className="space-y-2">
            {project.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-base text-text-secondary">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                {f}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {project.architecture && (
        <Card className="border-border bg-card p-6 md:p-8">
          <h2 className="ds-eyebrow mb-4">Architecture</h2>
          <p className="text-base leading-relaxed text-text-secondary">{project.architecture}</p>
        </Card>
      )}
    </PageShell>
  )
}
