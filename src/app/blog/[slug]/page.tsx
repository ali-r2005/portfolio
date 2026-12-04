import Image from "next/image"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Card } from "@/components/ui/card"
import { getAllPostSlugs, getPostData } from "@/lib/posts"
import { Markdown } from "@/components/markdown"
import { BASE_URL } from "@/lib/constants"

import { JsonLd } from "@/components/json-ld"
import { PageShell } from "@/components/layout/page-shell"
import { PageHeader } from "@/components/layout/page-header"
import { BackLink } from "@/components/layout/back-link"

export function generateStaticParams() {
  return getAllPostSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  let post
  try {
    post = getPostData(slug)
  } catch {
    return {
      title: "Post Not Found",
    }
  }

  const imageUrl = post.coverImage.startsWith("http")
    ? post.coverImage
    : `${BASE_URL}${post.coverImage}`

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: `${BASE_URL}/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
      authors: ["Ali Rami"],
      images: [
        {
          url: imageUrl,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [imageUrl],
    },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  let post
  try {
    post = getPostData(slug)
  } catch {
    notFound()
  }

  const imageUrl = post.coverImage.startsWith("http")
    ? post.coverImage
    : `${BASE_URL}${post.coverImage}`

  const jsonLdData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": post.excerpt,
    "datePublished": post.date,
    "url": `${BASE_URL}/blog/${post.slug}`,
    "image": imageUrl,
    "author": {
      "@type": "Person",
      "name": "Ali Rami",
      "url": BASE_URL,
    },
    "publisher": {
      "@type": "Person",
      "name": "Ali Rami",
      "url": BASE_URL,
    },
  }

  return (
    <PageShell>
      <JsonLd data={jsonLdData} />
      <BackLink href="/blog">Back to blog</BackLink>

      <PageHeader eyebrow={post.date} title={post.title} />

      <div className="relative mb-10 h-48 w-full overflow-hidden rounded-xl ring-1 ring-white/10 sm:h-64 md:h-80">
        <Image src={post.coverImage} alt={post.title} fill className="object-cover" priority />
      </div>

      <Card className="border-border bg-card p-4 sm:p-6 md:p-8">
        <div className="prose prose-invert prose-base max-w-none">
          <Markdown content={post.content} />
        </div>
      </Card>
    </PageShell>
  )
}
