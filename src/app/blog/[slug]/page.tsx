import Image from "next/image"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getAllPostSlugs, getPostData } from "@/lib/posts"
import { Markdown } from "@/components/markdown"
import { BASE_URL } from "@/lib/constants"

import { JsonLd } from "@/components/json-ld"
import { PageShell } from "@/components/layout/page-shell"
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
      <article className="mx-auto max-w-3xl">
        <BackLink href="/blog">Dream journal</BackLink>
        <header className="mb-12">
          <p data-reveal className="ds-eyebrow">
            {post.date}
          </p>
          <h1 data-reveal style={{ "--i": 1 } as React.CSSProperties} className="ds-h1 mt-5 !text-[clamp(2rem,5vw,3.6rem)]">
            {post.title}
          </h1>
          {post.excerpt && (
            <p data-reveal style={{ "--i": 2 } as React.CSSProperties} className="ds-lead mt-6">
              {post.excerpt}
            </p>
          )}
        </header>

        <div data-reveal className="ds-glass relative mb-14 aspect-[16/9] overflow-hidden !rounded-[1.6rem] p-2">
          <div className="relative h-full w-full overflow-hidden rounded-[1.1rem]">
            <Image src={post.coverImage} alt={post.title} fill sizes="(min-width: 768px) 768px, 100vw" className="object-cover" priority />
          </div>
        </div>

        <div data-reveal className="post-body">
          <Markdown content={post.content} />
        </div>
      </article>
    </PageShell>
  )
}
