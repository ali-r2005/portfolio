"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline"

interface ProjectImageGalleryProps {
  images: string[]
  alt: string
}

export function ProjectImageGallery({ images, alt }: ProjectImageGalleryProps) {
  const [current, setCurrent] = useState(0)

  if (images.length === 0) return null

  const goPrev = () => setCurrent((prev) => (prev - 1 + images.length) % images.length)
  const goNext = () => setCurrent((prev) => (prev + 1) % images.length)

  return (
    <div>
      <div className="ds-glass relative aspect-[16/10] w-full overflow-hidden !rounded-[1.6rem] p-2 sm:p-3">
        <div className="relative h-full w-full overflow-hidden rounded-[1.1rem] bg-black/30">
          {images.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt={`${alt} screenshot ${i + 1}`}
              fill
              sizes="(min-width: 1152px) 1100px, 100vw"
              priority={i === 0}
              className={`object-contain transition-[opacity,transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                i === current ? "scale-100 opacity-100 blur-0" : "pointer-events-none scale-[1.02] opacity-0 blur-sm"
              }`}
            />
          ))}
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute left-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[rgb(10_5_28/0.6)] text-white backdrop-blur-md transition-transform hover:-translate-x-0.5"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[rgb(10_5_28/0.6)] text-white backdrop-blur-md transition-transform hover:translate-x-0.5"
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
            <div className="absolute bottom-5 right-5 rounded-full bg-[rgb(10_5_28/0.7)] px-3 py-1 font-[family-name:var(--font-unbounded)] text-[0.65rem] tabular-nums text-white backdrop-blur-md">
              {String(current + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
            </div>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none]">
          {images.map((image, i) => (
            <button
              key={image}
              type="button"
              onClick={() => setCurrent(i)}
              aria-label={`View screenshot ${i + 1}`}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border transition-all duration-500 ${
                i === current ? "border-[var(--primary)] opacity-100" : "border-white/10 opacity-50 hover:opacity-90"
              }`}
            >
              <Image src={image} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
