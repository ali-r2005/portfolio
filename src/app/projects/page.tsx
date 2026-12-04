import Link from "next/link"
import type { Metadata } from "next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { projects } from "@/data/projects"
import { BASE_URL } from "@/lib/constants"

import { JsonLd } from "@/components/json-ld"
import { PageShell } from "@/components/layout/page-shell"
import { PageHeader } from "@/components/layout/page-header"

export const metadata: Metadata = {
  title: "Projects",
  description: "Portfolio of software applications, web projects, automation systems, and developer tools built by Ali Rami.",
  alternates: {
    canonical: `${BASE_URL}/projects`,
  },
  openGraph: {
    title: "Projects | Ali Rami",
    description: "Portfolio of software applications, web projects, automation systems, and developer tools built by Ali Rami.",
    url: `${BASE_URL}/projects`,
  },
}

export default function ProjectsPage() {
  const jsonLdData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Ali Rami's Projects",
    "description": "Portfolio of software applications, web projects, automation systems, and developer tools.",
    "url": `${BASE_URL}/projects`,
    "itemListElement": projects.map((project, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "SoftwareApplication",
        "name": project.title,
        "description": project.description,
        "url": `${BASE_URL}/projects/${project.slug}`,
        "applicationCategory": "DeveloperApplication",
        "author": {
          "@type": "Person",
          "name": "Ali Rami"
        }
      }
    }))
  }

  return (
    <PageShell>
      <JsonLd data={jsonLdData} />
      <PageHeader
        eyebrow="Vol. 02 / Work"
        title="Projects"
        subtitle="Things I've built, from proposal generators to automation workflows."
      />

      <div className="grid gap-6">
        {projects.map((project) => (
          <Card key={project.title} className="border-border bg-card transition-colors hover:bg-muted/50">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg text-foreground">
                    <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-primary">
                      {project.title}
                    </Link>
                  </CardTitle>
                  <CardDescription className="mt-2 text-base text-text-secondary">
                    {project.description}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="mb-4 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <Badge
                    key={t}
                    variant="secondary"
                    className="bg-sidebar text-sm text-muted-foreground"
                  >
                    {t}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href={`/projects/${project.slug}`}
                  className="group flex items-center gap-1 text-sm text-primary transition-colors hover:text-primary/80"
                >
                  Details
                  <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </Link>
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
            </CardContent>
          </Card>
        ))}
      </div>
    </PageShell>
  )
}
