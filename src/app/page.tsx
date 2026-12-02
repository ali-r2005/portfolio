import Image from "next/image"
import Link from "next/link"
import type { Metadata } from "next"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BASE_URL } from "@/lib/constants"
import { JsonLd } from "@/components/json-ld"
import { projects } from "@/data/projects"
import { experience } from "@/data/experience"
import { skills } from "@/data/skills"
import { ContactForm } from "@/components/contact-form"
import { DreamBackground } from "@/components/dream/dream-background"
import { HeroPoster } from "@/components/dream/hero-poster"
import { getSortedPostsData } from "@/lib/posts"
import {
  CodeBracketIcon,
  CpuChipIcon,
  LinkIcon,
  ArrowRightIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline"

const email = "ali.rami.6699@gmail.com"

const socialLinks = [
  { label: "GitHub", href: "https://github.com/ali-r2005" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ali-rami-63a998338" },
  { label: "X", href: "https://x.com/AliRami1219745" },
]

export const metadata: Metadata = {
  title: "Ali Rami — Full-Stack & Business Automation",
  description: "Full-Stack Developer & Business Automation Specialist portfolio showcasing projects, experience, and developer insights.",
  alternates: {
    canonical: BASE_URL,
  },
  verification: {
    google: "67JqrtGmsNlwWPMETTnPthV9l5FDbHfdUVRbV7n-qFA",
  },
}

const sectionLabelClass =
  "mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground"

export default function HomePage() {
  const jsonLdData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${BASE_URL}/#person`,
        "name": "Ali Rami",
        "jobTitle": "Full-Stack & Business Automation Specialist",
        "url": BASE_URL,
        "sameAs": [
          "https://github.com/ali-r2005",
          "https://www.linkedin.com/in/ali-rami-63a998338"
        ],
        "email": "mailto:ali.rami.6699@gmail.com"
      },
      {
        "@type": "WebSite",
        "@id": `${BASE_URL}/#website`,
        "url": BASE_URL,
        "name": "Ali Rami Portfolio",
        "description": "Full-Stack Developer & Business Automation Specialist portfolio showcasing web development projects, technical experience, and insights.",
        "publisher": {
          "@id": `${BASE_URL}/#person`
        }
      }
    ]
  }

  const aboutMe = [
    "I'm a software engineer who enjoys turning ideas into real products. I like understanding problems from both the technical and business perspectives before designing solutions that are scalable, maintainable, and practical.",
    "Over the past few years I've worked across the full stack, but recently I've been deeply focused on the JavaScript and TypeScript ecosystem, building modern web applications, automation platforms, and developer tools. Whether it's designing an API, architecting a system, or refining a user experience, I enjoy building software that solves real world problems and continuously learning better ways to do it."
  ]

  const focusAreas = [
    {
      title: "Full-Stack Web Development",
      icon: <CodeBracketIcon className="size-5 text-primary" />,
      description:
        "I build web applications with Next.js, React and TypeScript, from the database and API to the interface.",
    },
    {
      title: "Business Automation",
      icon: <CpuChipIcon className="size-5 text-primary" />,
      description:
        "I automate repetitive business processes with n8n workflows and internal tools, such as lead handling and proposal generation.",
    },
    {
      title: "Systems Integration",
      icon: <LinkIcon className="size-5 text-primary" />,
      description:
        "I connect CRM and ERP systems like Frappe CRM and ERPNext through APIs and webhooks so data flows between tools.",
    },
  ]

  const latestPosts = getSortedPostsData().slice(0, 3)

  return (
    <div className="dream-home relative w-full">
      <JsonLd data={jsonLdData} />
      <DreamBackground />
      <HeroPoster />

      <div className="relative z-10 mx-auto max-w-6xl p-8">
        {/* About Me Section */}
        <div className="mb-8 border-b border-border pb-8">
          <h2 className={sectionLabelClass}>
            <span className="h-3.5 w-3.5 rounded-full bg-primary" />
            About Me
          </h2>
          <Card className="border-border bg-card p-6 md:p-8">
            <div className="space-y-4">
              {aboutMe.map((paragraph, index) => (
                <p key={index} className="text-base leading-relaxed text-foreground md:text-lg">
                  {paragraph}
                </p>
              ))}
            </div>
          </Card>
        </div>

        {/* What I Do */}
        <div className="mb-8 border-b border-border pb-8">
          <h2 className={sectionLabelClass}>
            <span className="h-3.5 w-3.5 rounded-full bg-primary" />
            What I Do
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {focusAreas.map((area) => (
              <Card key={area.title} className="border-border bg-card p-6 md:p-8">
                <CardHeader className="p-0 pb-4">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-sidebar">
                    {area.icon}
                  </div>
                  <CardTitle className="text-lg font-semibold text-foreground">{area.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-0 pt-2">
                  <p className="text-base leading-relaxed text-text-secondary">{area.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Projects */}
        <div className="mb-8 border-b border-border pb-8">
          <h2 className={sectionLabelClass}>
            <span className="h-3.5 w-3.5 rounded-full bg-primary" />
            Projects
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {projects.map((project) => (
              <Card key={project.slug} className="border-border bg-card transition-colors hover:bg-muted/50">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg text-foreground">
                    <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-primary">
                      {project.title}
                    </Link>
                  </CardTitle>
                  <CardDescription className="mt-2 text-base text-text-secondary">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="mb-4 flex flex-wrap gap-2">
                    {project.tech.slice(0, 4).map((t) => (
                      <Badge key={t} variant="secondary" className="bg-sidebar text-sm text-muted-foreground">
                        {t}
                      </Badge>
                    ))}
                  </div>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="group flex items-center gap-1 text-sm text-primary transition-colors hover:text-primary/80"
                  >
                    View details
                    <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <div className="mb-8 border-b border-border pb-8">
          <h2 className={sectionLabelClass}>
            <span className="h-3.5 w-3.5 rounded-full bg-primary" />
            Tech Stack
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {skills.map((group) => (
              <Card key={group.category} className="border-border bg-card">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg font-semibold text-foreground">{group.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <Badge key={item} variant="secondary" className="bg-sidebar p-2 text-sm text-text-secondary">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div className="mb-8 border-b border-border pb-8">
          <h2 className={sectionLabelClass}>
            <span className="h-3.5 w-3.5 rounded-full bg-primary" />
            Experience
          </h2>
          <div className="relative pl-8">
            <div className="absolute left-[15px] top-2 h-full w-[2px] bg-muted" />
            {experience.map((exp) => (
              <div key={`${exp.company}-${exp.role}`} className="relative mb-8 last:mb-0">
                <div className="absolute -left-8 mt-2 flex h-4 w-4 items-center justify-center">
                  <div className="h-4 w-4 rounded-full border-2 border-primary bg-card" />
                </div>
                <Card className="border-border bg-card p-4 sm:p-6">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{exp.role}</h3>
                      <p className="mt-1 text-base text-primary">{exp.company}</p>
                    </div>
                    <span className="shrink-0 text-sm text-muted-foreground">{exp.period}</span>
                  </div>
                  <p className="mt-4 text-base leading-relaxed text-text-secondary">{exp.description}</p>
                </Card>
              </div>
            ))}
          </div>
        </div>

        {/* Latest Writing */}
        <div className="mb-8 border-b border-border pb-8">
          <h2 className={sectionLabelClass}>
            <span className="h-3.5 w-3.5 rounded-full bg-primary" />
            Latest Writing
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {latestPosts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`}>
                <Card className="h-full overflow-hidden border-border bg-card pt-0 transition-colors hover:bg-muted/50">
                  <div className="relative h-44 w-auto">
                    <Image src={post.coverImage} alt={post.title} fill className="object-cover" />
                  </div>
                  <CardHeader className="pb-3 pt-6">
                    <CardTitle className="text-lg text-foreground">{post.title}</CardTitle>
                    <span className="text-sm text-muted-foreground">{post.date}</span>
                  </CardHeader>
                  <CardContent className="pb-6">
                    <p className="text-base leading-relaxed text-text-secondary">{post.excerpt}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          <div className="mt-6">
            <Link href="/blog" className="text-sm text-primary transition-colors hover:text-primary/80">
              Read all articles →
            </Link>
          </div>
        </div>

        {/* Contact */}
        <div id="contact" className="mb-8 scroll-mt-24">
          <h2 className={sectionLabelClass}>
            <span className="h-3.5 w-3.5 rounded-full bg-primary" />
            Contact
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
            <Card className="border-border bg-card p-6 md:p-8">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-lg font-semibold text-foreground">Send me a message</CardTitle>
                <CardDescription className="mt-2 text-base text-text-secondary">
                  Questions, opportunities, or just want to say hi. I read every message.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0 pt-2">
                <ContactForm />
              </CardContent>
            </Card>

            <Card className="h-fit border-border bg-card p-6 md:p-8">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-lg font-semibold text-foreground">Elsewhere</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 p-0 pt-2">
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-4 rounded-lg px-4 py-2 text-base text-text-secondary transition-colors hover:bg-muted hover:text-foreground"
                >
                  <EnvelopeIcon className="size-5 text-primary" />
                  {email}
                </a>
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 rounded-lg px-4 py-2 text-base text-text-secondary transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <ArrowRightIcon className="size-5 text-primary" />
                    {link.label}
                  </a>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
