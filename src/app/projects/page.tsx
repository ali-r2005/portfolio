import type { Metadata } from "next"
import { projects } from "@/data/projects"
import { BASE_URL } from "@/lib/constants"
import { JsonLd } from "@/components/json-ld"
import { PageShell } from "@/components/layout/page-shell"
import { PageHeader } from "@/components/layout/page-header"
import { AlbumSleeve } from "@/components/home/album-sleeve"

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Portfolio of software applications, web projects, automation systems, and developer tools built by Ali Rami.",
  alternates: { canonical: `${BASE_URL}/projects` },
  openGraph: {
    title: "Projects | Ali Rami",
    description:
      "Portfolio of software applications, web projects, automation systems, and developer tools built by Ali Rami.",
    url: `${BASE_URL}/projects`,
  },
}

export default function ProjectsPage() {
  const jsonLdData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Ali Rami's Projects",
    description: "Portfolio of software applications, web projects, automation systems, and developer tools.",
    url: `${BASE_URL}/projects`,
    itemListElement: projects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "SoftwareApplication",
        name: project.title,
        description: project.description,
        url: `${BASE_URL}/projects/${project.slug}`,
        applicationCategory: "DeveloperApplication",
        author: { "@type": "Person", name: "Ali Rami" },
      },
    })),
  }

  return (
    <PageShell>
      <JsonLd data={jsonLdData} />
      <PageHeader
        eyebrow="The discography"
        title="Projects"
        subtitle="Things I've built, from proposal generators to automation workflows. Hover a record to pull out the vinyl."
      />

      <div className="grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, i) => (
          <article key={project.slug} data-reveal style={{ "--i": i % 3 } as React.CSSProperties}>
            <div className="pr-[12%]">
              <AlbumSleeve project={project} index={i} sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 85vw" />
            </div>
            <p className="mt-6 line-clamp-3 text-base leading-relaxed text-white/70">{project.description}</p>
          </article>
        ))}
      </div>
    </PageShell>
  )
}
