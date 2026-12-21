import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import { ArrowRightIcon } from "@heroicons/react/24/outline"
import "@/components/home/home.css"
import { getSortedPostsData } from "@/lib/posts"
import { BASE_URL } from "@/lib/constants"

import { JsonLd } from "@/components/json-ld"
import { PageShell } from "@/components/layout/page-shell"
import { PageHeader } from "@/components/layout/page-header"

export const metadata: Metadata = {
  title: "Blog",
  description: "Articles, tutorials, and technical thoughts on full-stack development, business automation, and software engineering by Ali Rami.",
  alternates: {
    canonical: `${BASE_URL}/blog`,
  },
  openGraph: {
    title: "Blog | Ali Rami",
    description: "Articles, tutorials, and technical thoughts on full-stack development, business automation, and software engineering by Ali Rami.",
    url: `${BASE_URL}/blog`,
  },
}

export default function BlogPage() {
  const posts = getSortedPostsData()

  const jsonLdData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "Ali Rami's Blog",
    "description": "Articles, tutorials, and technical thoughts on full-stack development, business automation, and software engineering.",
    "url": `${BASE_URL}/blog`,
    "blogPost": posts.map((post) => ({
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.excerpt,
      "datePublished": post.date,
      "url": `${BASE_URL}/blog/${post.slug}`,
      "image": post.coverImage.startsWith("http") ? post.coverImage : `${BASE_URL}${post.coverImage}`
    }))
  }

  return (
    <PageShell>
      <JsonLd data={jsonLdData} />
      <PageHeader
        eyebrow="Dream journal"
        title="Blog"
        subtitle="Articles and thoughts on building software that keeps running."
      />

      <ol className="border-t border-white/10">
        {posts.map((post, i) => (
          <li key={post.slug} data-reveal style={{ "--i": i % 4 } as React.CSSProperties}>
            <Link
              href={`/blog/${post.slug}`}
              className="track-row group grid items-center gap-6 border-b border-white/10 px-2 py-8 sm:grid-cols-[13rem_1fr_auto] md:gap-10 md:px-4 md:py-10"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
                <Image
                  src={post.coverImage}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 208px, 100vw"
                  className="object-cover [filter:url(#thermal)] transition-[filter,transform] duration-700 group-hover:scale-105 group-hover:[filter:none]"
                />
              </div>
              <div>
                <span className="ds-eyebrow !text-[0.6rem]">{post.date}</span>
                <h2 className="ds-h3 mt-3 !text-[clamp(1.2rem,2.2vw,1.7rem)]">{post.title}</h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/70">{post.excerpt}</p>
              </div>
              <span className="hidden h-12 w-12 items-center justify-center rounded-full border border-white/20 transition-transform duration-700 group-hover:translate-x-2 sm:flex">
                <ArrowRightIcon className="h-5 w-5" />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </PageShell>
  )
}
